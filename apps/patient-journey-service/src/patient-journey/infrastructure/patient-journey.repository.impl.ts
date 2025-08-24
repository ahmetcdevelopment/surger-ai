import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';
import { PatientJourney, JourneyStatus } from '../domain/patient-journey.entity';
import { PatientJourneyRepository } from '../domain/patient-journey.repository';

@Injectable()
export class PatientJourneyRepositoryImpl implements PatientJourneyRepository {
  constructor(
    @InjectRepository(PatientJourney)
    private readonly ormRepository: Repository<PatientJourney>,
  ) {}

  async findById(id: string): Promise<PatientJourney | null> {
    return this.ormRepository.findOne({ 
      where: { id },
      relations: ['stages']
    });
  }

  async findByPatientId(patientId: string): Promise<PatientJourney[]> {
    return this.ormRepository.find({ 
      where: { patientId },
      relations: ['stages'],
      order: { createdAt: 'DESC' }
    });
  }

  async findByAppointmentId(appointmentId: string): Promise<PatientJourney | null> {
    return this.ormRepository.findOne({ 
      where: { appointmentId },
      relations: ['stages']
    });
  }

  async findByTreatmentType(treatmentType: TreatmentType): Promise<PatientJourney[]> {
    return this.ormRepository.find({ 
      where: { treatmentType },
      relations: ['stages'],
      order: { createdAt: 'DESC' }
    });
  }

  async findByStatus(status: JourneyStatus): Promise<PatientJourney[]> {
    return this.ormRepository.find({ 
      where: { status },
      relations: ['stages'],
      order: { createdAt: 'DESC' }
    });
  }

  async findActiveJourneys(): Promise<PatientJourney[]> {
    return this.ormRepository.find({ 
      where: { status: JourneyStatus.ACTIVE },
      relations: ['stages'],
      order: { createdAt: 'ASC' }
    });
  }

  async findByCurrentStage(stageName: string): Promise<PatientJourney[]> {
    return this.ormRepository.find({ 
      where: { 
        currentStage: stageName,
        status: JourneyStatus.ACTIVE
      },
      relations: ['stages'],
      order: { createdAt: 'ASC' }
    });
  }

  async findOverdueJourneys(): Promise<PatientJourney[]> {
    return this.ormRepository.find({
      where: {
        status: JourneyStatus.ACTIVE,
        estimatedCompletion: LessThan(new Date())
      },
      relations: ['stages'],
      order: { estimatedCompletion: 'ASC' }
    });
  }

  async save(journey: PatientJourney): Promise<PatientJourney> {
    return this.ormRepository.save(journey);
  }

  async delete(id: string): Promise<void> {
    await this.ormRepository.delete(id);
  }
}
