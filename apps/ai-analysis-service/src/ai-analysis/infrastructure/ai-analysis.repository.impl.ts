import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';
import { AIAnalysis, AnalysisStatus, AnalysisType } from '../domain/ai-analysis.entity';
import { AIAnalysisRepository } from '../domain/ai-analysis.repository';

@Injectable()
export class AIAnalysisRepositoryImpl implements AIAnalysisRepository {
  constructor(
    @InjectRepository(AIAnalysis)
    private readonly ormRepository: Repository<AIAnalysis>,
  ) {}

  async findById(id: string): Promise<AIAnalysis | null> {
    return this.ormRepository.findOne({ where: { id } });
  }

  async findByJourneyId(journeyId: string): Promise<AIAnalysis[]> {
    return this.ormRepository.find({ 
      where: { journeyId },
      order: { createdAt: 'DESC' }
    });
  }

  async findByPatientId(patientId: string): Promise<AIAnalysis[]> {
    return this.ormRepository.find({ 
      where: { patientId },
      order: { createdAt: 'DESC' }
    });
  }

  async findByTreatmentType(treatmentType: TreatmentType): Promise<AIAnalysis[]> {
    return this.ormRepository.find({ 
      where: { treatmentType },
      order: { createdAt: 'DESC' }
    });
  }

  async findByStatus(status: AnalysisStatus): Promise<AIAnalysis[]> {
    return this.ormRepository.find({ 
      where: { status },
      order: { createdAt: 'ASC' }
    });
  }

  async findByAnalysisType(analysisType: AnalysisType): Promise<AIAnalysis[]> {
    return this.ormRepository.find({ 
      where: { analysisType },
      order: { createdAt: 'DESC' }
    });
  }

  async findPendingAnalyses(): Promise<AIAnalysis[]> {
    return this.ormRepository.find({ 
      where: { status: AnalysisStatus.PENDING },
      order: { createdAt: 'ASC' }
    });
  }

  async findAnomalousResults(): Promise<AIAnalysis[]> {
    return this.ormRepository
      .createQueryBuilder('analysis')
      .where('analysis.status = :status', { status: AnalysisStatus.COMPLETED })
      .andWhere('jsonb_array_length(analysis.anomalies) > 0')
      .orderBy('analysis.createdAt', 'DESC')
      .getMany();
  }

  async save(analysis: AIAnalysis): Promise<AIAnalysis> {
    return this.ormRepository.save(analysis);
  }

  async delete(id: string): Promise<void> {
    await this.ormRepository.delete(id);
  }
}
