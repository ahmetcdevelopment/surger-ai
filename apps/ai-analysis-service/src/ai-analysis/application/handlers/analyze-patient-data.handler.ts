import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Injectable, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { AnalyzePatientDataCommand } from '../commands/analyze-patient-data.command';
import { AIAnalysis } from '../../domain/ai-analysis.entity';
import { AIAnalysisRepository } from '../../domain/ai-analysis.repository';
import { AIEngineService } from '../services/ai-engine.service';

@CommandHandler(AnalyzePatientDataCommand)
@Injectable()
export class AnalyzePatientDataHandler implements ICommandHandler<AnalyzePatientDataCommand> {
  constructor(
    @Inject('AI_ANALYSIS_REPOSITORY')
    private readonly analysisRepository: AIAnalysisRepository,
    private readonly aiEngineService: AIEngineService,
    private readonly eventBus: EventBus,
    @Inject('EVENT_BUS')
    private readonly eventClient: ClientKafka,
  ) {}

  async execute(command: AnalyzePatientDataCommand): Promise<AIAnalysis> {
    const { journeyId, patientId, treatmentType, analysisType, inputData } = command;

    // Create analysis record
    const analysis = new AIAnalysis(
      journeyId,
      patientId,
      treatmentType,
      analysisType,
      inputData
    );

    // Save initial analysis
    let savedAnalysis = await this.analysisRepository.save(analysis);

    try {
      // Start processing
      savedAnalysis.startProcessing();
      await this.analysisRepository.save(savedAnalysis);

      // Run AI analysis
      const result = await this.aiEngineService.analyzePatientData(
        treatmentType,
        analysisType,
        inputData
      );

      // Complete analysis
      savedAnalysis.completeAnalysis(result);
      savedAnalysis = await this.analysisRepository.save(savedAnalysis);

      // Publish domain events
      savedAnalysis.markEventsForDispatch();
      for (const event of savedAnalysis.domainEvents) {
        this.eventBus.publish(event);
        // Also publish to Kafka for inter-service communication
        this.eventClient.emit('analysis.completed', event);
      }
      savedAnalysis.clearEvents();

    } catch (error) {
      // Handle analysis failure
      savedAnalysis.failAnalysis(error.message);
      await this.analysisRepository.save(savedAnalysis);
      throw error;
    }

    return savedAnalysis;
  }
}
