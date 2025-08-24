import { Injectable, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { PatientJourney, AIAnalysis } from '../graphql/graphql';

@Injectable()
export class PatientJourneyService {
  constructor(
    @Inject('PATIENT_JOURNEY_SERVICE') private readonly journeyClient: ClientKafka,
  ) {}

  async getPatientJourney(id: string): Promise<PatientJourney> {
    return firstValueFrom(
      this.journeyClient.send('journey.get', { id })
    );
  }

  async getPatientJourneys(patientId: string): Promise<PatientJourney[]> {
    return firstValueFrom(
      this.journeyClient.send('journey.patient', { patientId })
    );
  }

  async getAIAnalysis(id: string): Promise<AIAnalysis> {
    return firstValueFrom(
      this.journeyClient.send('analysis.get', { id })
    );
  }

  async getPatientAnalyses(patientId: string): Promise<AIAnalysis[]> {
    return firstValueFrom(
      this.journeyClient.send('analysis.patient', { patientId })
    );
  }

  subscribeToJourneyUpdates(patientId?: string) {
    return this.journeyClient.emit('journey.subscribe', { patientId });
  }

  subscribeToAnalysisUpdates(patientId?: string) {
    return this.journeyClient.emit('analysis.subscribe', { patientId });
  }
}
