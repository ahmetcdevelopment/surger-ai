import { Injectable, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { Saga, SagaStatus } from './saga.entity';
import { SagaStep, StepStatus } from './saga-step.entity';
import { SagaRepository } from './saga.repository';

export interface SagaStepDefinition {
  name: string;
  service: string;
  command: string;
  compensationCommand?: string;
  compensationData?: Record<string, any>;
}

@Injectable()
export class SagaOrchestrator {
  constructor(
    @Inject('SAGA_REPOSITORY')
    private readonly sagaRepository: SagaRepository,
    @Inject('EVENT_BUS')
    private readonly eventClient: ClientKafka,
  ) {}

  async startSaga(
    sagaType: string,
    sagaData: Record<string, any>,
    steps: SagaStepDefinition[]
  ): Promise<Saga> {
    // Create saga
    const saga = new Saga(sagaType, sagaData);
    saga.start();

    // Create saga steps
    for (const stepDef of steps) {
      const step = new SagaStep(saga.id, stepDef.name, stepDef.compensationData);
      saga.steps.push(step);
    }

    // Save saga
    const savedSaga = await this.sagaRepository.save(saga);

    // Start executing first step
    await this.executeNextStep(savedSaga, steps);

    return savedSaga;
  }

  async handleStepCompletion(sagaId: string, stepName: string, success: boolean, data?: Record<string, any>, error?: string): Promise<void> {
    const saga = await this.sagaRepository.findById(sagaId);
    if (!saga) {
      throw new Error(`Saga ${sagaId} not found`);
    }

    const step = saga.steps.find(s => s.stepName === stepName);
    if (!step) {
      throw new Error(`Step ${stepName} not found in saga ${sagaId}`);
    }

    if (success) {
      step.complete(data);
      saga.updateData(data || {});

      // Check if all steps are completed
      const allCompleted = saga.steps.every(s => s.status === StepStatus.COMPLETED);
      if (allCompleted) {
        saga.complete();
      } else {
        // Execute next step
        const stepDefinitions = await this.getStepDefinitions(saga.sagaType);
        await this.executeNextStep(saga, stepDefinitions);
      }
    } else {
      step.fail(error || 'Unknown error');
      saga.fail(error || 'Step failed');
      
      // Start compensation
      await this.startCompensation(saga);
    }

    await this.sagaRepository.save(saga);
  }

  private async executeNextStep(saga: Saga, stepDefinitions: SagaStepDefinition[]): Promise<void> {
    const nextStep = saga.steps.find(s => s.status === StepStatus.PENDING);
    if (!nextStep) {
      return;
    }

    const stepDef = stepDefinitions.find(s => s.name === nextStep.stepName);
    if (!stepDef) {
      throw new Error(`Step definition not found for ${nextStep.stepName}`);
    }

    nextStep.start();
    saga.updateCurrentStep(nextStep.stepName);

    // Send command to appropriate service
    const commandData = {
      sagaId: saga.id,
      stepName: nextStep.stepName,
      ...saga.sagaData
    };

    this.eventClient.emit(stepDef.command, commandData);
  }

  private async startCompensation(saga: Saga): Promise<void> {
    saga.startCompensation();

    // Compensate completed steps in reverse order
    const completedSteps = saga.steps
      .filter(s => s.status === StepStatus.COMPLETED)
      .reverse();

    for (const step of completedSteps) {
      await this.compensateStep(saga, step);
    }

    saga.completeCompensation();
  }

  private async compensateStep(saga: Saga, step: SagaStep): Promise<void> {
    const stepDefinitions = await this.getStepDefinitions(saga.sagaType);
    const stepDef = stepDefinitions.find(s => s.name === step.stepName);

    if (stepDef?.compensationCommand) {
      step.startCompensation();

      const compensationData = {
        sagaId: saga.id,
        stepName: step.stepName,
        originalData: step.stepData,
        compensationData: step.compensationData,
        ...saga.sagaData
      };

      this.eventClient.emit(stepDef.compensationCommand, compensationData);
    }

    step.completeCompensation();
  }

  private async getStepDefinitions(sagaType: string): Promise<SagaStepDefinition[]> {
    // This would typically come from configuration or a registry
    switch (sagaType) {
      case 'APPOINTMENT_TO_JOURNEY_SAGA':
        return [
          {
            name: 'SCHEDULE_APPOINTMENT',
            service: 'appointment-service',
            command: 'appointment.schedule',
            compensationCommand: 'appointment.cancel'
          },
          {
            name: 'CREATE_INVOICE',
            service: 'billing-service',
            command: 'invoice.create',
            compensationCommand: 'invoice.cancel'
          },
          {
            name: 'PROCESS_PAYMENT',
            service: 'billing-service',
            command: 'payment.process',
            compensationCommand: 'payment.refund'
          },
          {
            name: 'START_JOURNEY',
            service: 'patient-journey-service',
            command: 'journey.start',
            compensationCommand: 'journey.cancel'
          },
          {
            name: 'SEND_CONFIRMATION',
            service: 'notification-service',
            command: 'notification.send'
          }
        ];
      default:
        return [];
    }
  }
}
