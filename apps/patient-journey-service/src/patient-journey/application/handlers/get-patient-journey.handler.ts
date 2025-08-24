import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { GetPatientJourneyQuery } from '../queries/get-patient-journey.query';
import { PatientJourney } from '../../domain/patient-journey.entity';
import { PatientJourneyRepository } from '../../domain/patient-journey.repository';

@QueryHandler(GetPatientJourneyQuery)
@Injectable()
export class GetPatientJourneyHandler implements IQueryHandler<GetPatientJourneyQuery> {
  constructor(
    @Inject('PATIENT_JOURNEY_REPOSITORY')
    private readonly journeyRepository: PatientJourneyRepository,
  ) {}

  async execute(query: GetPatientJourneyQuery): Promise<PatientJourney> {
    const { journeyId } = query;

    const journey = await this.journeyRepository.findById(journeyId);
    if (!journey) {
      throw new NotFoundException('Patient journey not found');
    }

    return journey;
  }
}
