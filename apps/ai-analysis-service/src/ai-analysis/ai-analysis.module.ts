import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AIAnalysis } from './domain/ai-analysis.entity';
import { AIAnalysisRepositoryImpl } from './infrastructure/ai-analysis.repository.impl';
import { AIAnalysisController } from './presentation/ai-analysis.controller';
import { AIEngineService } from './application/services/ai-engine.service';
import { AnalyzePatientDataHandler } from './application/handlers/analyze-patient-data.handler';
import { JourneyStageCompletedHandler } from './application/event-handlers/journey-stage-completed.handler';

const CommandHandlers = [
  AnalyzePatientDataHandler,
];

const EventHandlers = [
  JourneyStageCompletedHandler,
];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([AIAnalysis]),
    ClientsModule.register([
      {
        name: 'EVENT_BUS',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'ai-analysis-service-events',
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
          },
        },
      },
    ]),
  ],
  controllers: [AIAnalysisController],
  providers: [
    AIEngineService,
    {
      provide: 'AI_ANALYSIS_REPOSITORY',
      useClass: AIAnalysisRepositoryImpl,
    },
    ...CommandHandlers,
    ...EventHandlers,
  ],
})
export class AIAnalysisModule {}
