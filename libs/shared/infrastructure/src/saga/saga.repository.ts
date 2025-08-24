import { Repository } from '@aesthetic-clinic-crm/shared/domain';
import { Saga, SagaStatus } from './saga.entity';

export interface SagaRepository extends Repository<Saga, string> {
  findBySagaType(sagaType: string): Promise<Saga[]>;
  findByStatus(status: SagaStatus): Promise<Saga[]>;
  findActiveSagas(): Promise<Saga[]>;
  findFailedSagas(): Promise<Saga[]>;
}
