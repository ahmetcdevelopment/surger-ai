import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { AppointmentStatus, TreatmentType } from '@aesthetic-clinic-crm/shared/domain';
import { Appointment } from '../domain/appointment.entity';
import { AppointmentRepository } from '../domain/appointment.repository';

@Injectable()
export class AppointmentRepositoryImpl implements AppointmentRepository {
  constructor(
    @InjectRepository(Appointment)
    private readonly ormRepository: Repository<Appointment>,
  ) {}

  async findById(id: string): Promise<Appointment | null> {
    return this.ormRepository.findOne({ where: { id } });
  }

  async findByPatientId(patientId: string): Promise<Appointment[]> {
    return this.ormRepository.find({ 
      where: { patientId },
      order: { scheduledAt: 'DESC' }
    });
  }

  async findByDoctorId(doctorId: string): Promise<Appointment[]> {
    return this.ormRepository.find({ 
      where: { doctorId },
      order: { scheduledAt: 'ASC' }
    });
  }

  async findByClinicId(clinicId: string): Promise<Appointment[]> {
    return this.ormRepository.find({ 
      where: { clinicId },
      order: { scheduledAt: 'ASC' }
    });
  }

  async findByStatus(status: AppointmentStatus): Promise<Appointment[]> {
    return this.ormRepository.find({ 
      where: { status },
      order: { scheduledAt: 'ASC' }
    });
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Appointment[]> {
    return this.ormRepository.find({
      where: {
        scheduledAt: Between(startDate, endDate)
      },
      order: { scheduledAt: 'ASC' }
    });
  }

  async findUpcoming(patientId?: string): Promise<Appointment[]> {
    const where: any = {
      scheduledAt: Between(new Date(), new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)), // Next 30 days
      status: In([AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED])
    };

    if (patientId) {
      where.patientId = patientId;
    }

    return this.ormRepository.find({
      where,
      order: { scheduledAt: 'ASC' }
    });
  }

  async findByTreatmentType(treatmentType: TreatmentType): Promise<Appointment[]> {
    return this.ormRepository.find({ 
      where: { treatmentType },
      order: { scheduledAt: 'DESC' }
    });
  }

  async findConflicting(doctorId: string, scheduledAt: Date, duration: number): Promise<Appointment[]> {
    const startTime = new Date(scheduledAt);
    const endTime = new Date(scheduledAt.getTime() + duration * 60000);

    return this.ormRepository
      .createQueryBuilder('appointment')
      .where('appointment.doctorId = :doctorId', { doctorId })
      .andWhere('appointment.status NOT IN (:...excludedStatuses)', { 
        excludedStatuses: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW] 
      })
      .andWhere(
        '(appointment.scheduledAt < :endTime AND ' +
        'appointment.scheduledAt + INTERVAL \'1 minute\' * appointment.duration > :startTime)',
        { startTime, endTime }
      )
      .getMany();
  }

  async findPaginated(page: number, limit: number): Promise<{ data: Appointment[]; total: number }> {
    const [data, total] = await this.ormRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { scheduledAt: 'DESC' }
    });

    return { data, total };
  }

  async save(appointment: Appointment): Promise<Appointment> {
    return this.ormRepository.save(appointment);
  }

  async delete(id: string): Promise<void> {
    await this.ormRepository.delete(id);
  }
}
