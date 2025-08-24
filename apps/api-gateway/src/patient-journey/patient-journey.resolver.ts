import { Resolver, Query, Args, Subscription } from '@nestjs/graphql';
import { Inject, UseGuards } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { PatientJourneyService } from './patient-journey.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PatientJourney, AIAnalysis } from '../graphql/graphql';

@Resolver('PatientJourney')
export class PatientJourneyResolver {
  constructor(
    @Inject('PATIENT_JOURNEY_SERVICE') private readonly journeyClient: ClientKafka,
    private readonly journeyService: PatientJourneyService,
  ) {}

  @Query('patientJourney')
  @UseGuards(JwtAuthGuard)
  async patientJourney(@Args('id') id: string): Promise<PatientJourney> {
    return this.journeyService.getPatientJourney(id);
  }

  @Query('patientJourneys')
  @UseGuards(JwtAuthGuard)
  async patientJourneys(@Args('patientId') patientId: string): Promise<PatientJourney[]> {
    return this.journeyService.getPatientJourneys(patientId);
  }

  @Query('aiAnalysis')
  @UseGuards(JwtAuthGuard)
  async aiAnalysis(@Args('id') id: string): Promise<AIAnalysis> {
    return this.journeyService.getAIAnalysis(id);
  }

  @Query('patientAnalyses')
  @UseGuards(JwtAuthGuard)
  async patientAnalyses(@Args('patientId') patientId: string): Promise<AIAnalysis[]> {
    return this.journeyService.getPatientAnalyses(patientId);
  }

  @Subscription('journeyUpdated')
  @UseGuards(JwtAuthGuard)
  journeyUpdated(@Args('patientId') patientId?: string) {
    return this.journeyService.subscribeToJourneyUpdates(patientId);
  }

  @Subscription('analysisCompleted')
  @UseGuards(JwtAuthGuard)
  analysisCompleted(@Args('patientId') patientId?: string) {
    return this.journeyService.subscribeToAnalysisUpdates(patientId);
  }
}
