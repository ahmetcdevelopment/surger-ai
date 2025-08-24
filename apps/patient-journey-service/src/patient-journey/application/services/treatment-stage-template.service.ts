import { Injectable } from '@nestjs/common';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';

@Injectable()
export class TreatmentStageTemplateService {
  private readonly treatmentStages: Record<TreatmentType, string[]> = {
    [TreatmentType.HAIR_TRANSPLANT]: [
      'pre_consultation',
      'blood_tests',
      'procedure_day',
      'immediate_post_op',
      'day_3_checkup',
      'week_1_checkup',
      'week_2_checkup',
      'month_1_checkup',
      'month_3_checkup',
      'month_6_checkup',
      'month_12_final'
    ],
    [TreatmentType.BOTOX]: [
      'consultation',
      'treatment_day',
      'day_3_followup',
      'week_2_assessment',
      'month_3_touchup'
    ],
    [TreatmentType.DERMAL_FILLERS]: [
      'consultation',
      'treatment_day',
      'day_1_checkup',
      'week_2_assessment',
      'month_6_followup'
    ],
    [TreatmentType.RHINOPLASTY]: [
      'pre_consultation',
      'medical_clearance',
      'surgery_day',
      'day_1_post_op',
      'week_1_checkup',
      'week_2_checkup',
      'month_1_checkup',
      'month_3_checkup',
      'month_6_checkup',
      'year_1_final'
    ],
    [TreatmentType.BREAST_AUGMENTATION]: [
      'consultation',
      'pre_op_planning',
      'surgery_day',
      'day_1_post_op',
      'week_1_checkup',
      'week_6_checkup',
      'month_3_checkup',
      'month_6_checkup',
      'year_1_final'
    ],
    [TreatmentType.LASER_HAIR_REMOVAL]: [
      'consultation',
      'session_1',
      'session_2',
      'session_3',
      'session_4',
      'session_5',
      'session_6',
      'final_assessment'
    ],
    [TreatmentType.SKIN_RESURFACING]: [
      'consultation',
      'pre_treatment_prep',
      'treatment_day',
      'day_3_checkup',
      'week_1_checkup',
      'week_4_checkup',
      'month_3_final'
    ],
    [TreatmentType.CHEMICAL_PEEL]: [
      'consultation',
      'skin_prep',
      'treatment_day',
      'day_3_checkup',
      'week_2_assessment',
      'month_1_final'
    ],
    [TreatmentType.MICRONEEDLING]: [
      'consultation',
      'treatment_day',
      'day_1_checkup',
      'week_2_assessment',
      'month_1_followup'
    ],
    [TreatmentType.LIPOSUCTION]: [
      'consultation',
      'pre_op_clearance',
      'surgery_day',
      'day_1_post_op',
      'week_1_checkup',
      'week_4_checkup',
      'month_3_checkup',
      'month_6_final'
    ],
    [TreatmentType.FACELIFT]: [
      'consultation',
      'pre_op_planning',
      'surgery_day',
      'day_1_post_op',
      'week_1_checkup',
      'week_2_checkup',
      'month_1_checkup',
      'month_3_checkup',
      'month_6_checkup',
      'year_1_final'
    ],
    [TreatmentType.BROW_LIFT]: [
      'consultation',
      'pre_op_clearance',
      'surgery_day',
      'day_1_post_op',
      'week_1_checkup',
      'month_1_checkup',
      'month_3_checkup',
      'month_6_final'
    ],
    [TreatmentType.CONSULTATION]: [
      'initial_consultation',
      'assessment_complete'
    ]
  };

  private readonly treatmentDurations: Record<TreatmentType, number> = {
    [TreatmentType.HAIR_TRANSPLANT]: 365, // 1 year
    [TreatmentType.BOTOX]: 90, // 3 months
    [TreatmentType.DERMAL_FILLERS]: 180, // 6 months
    [TreatmentType.RHINOPLASTY]: 365, // 1 year
    [TreatmentType.BREAST_AUGMENTATION]: 365, // 1 year
    [TreatmentType.LASER_HAIR_REMOVAL]: 180, // 6 months
    [TreatmentType.SKIN_RESURFACING]: 90, // 3 months
    [TreatmentType.CHEMICAL_PEEL]: 30, // 1 month
    [TreatmentType.MICRONEEDLING]: 30, // 1 month
    [TreatmentType.LIPOSUCTION]: 180, // 6 months
    [TreatmentType.FACELIFT]: 365, // 1 year
    [TreatmentType.BROW_LIFT]: 180, // 6 months
    [TreatmentType.CONSULTATION]: 1, // 1 day
  };

  getStagesForTreatment(treatmentType: TreatmentType): string[] {
    return this.treatmentStages[treatmentType] || ['consultation', 'treatment', 'followup'];
  }

  getEstimatedDuration(treatmentType: TreatmentType): number {
    return this.treatmentDurations[treatmentType] || 30;
  }

  getStageDescription(treatmentType: TreatmentType, stageName: string): string {
    const stageDescriptions: Record<string, string> = {
      'pre_consultation': 'Initial consultation and assessment',
      'blood_tests': 'Pre-operative blood work and medical clearance',
      'procedure_day': 'Day of the procedure',
      'immediate_post_op': 'Immediate post-operative care',
      'day_1_checkup': '24-hour post-procedure checkup',
      'day_3_checkup': '3-day post-procedure checkup',
      'week_1_checkup': '1-week follow-up appointment',
      'week_2_checkup': '2-week follow-up appointment',
      'month_1_checkup': '1-month follow-up appointment',
      'month_3_checkup': '3-month follow-up appointment',
      'month_6_checkup': '6-month follow-up appointment',
      'year_1_final': 'Final 1-year assessment',
      'consultation': 'Initial consultation',
      'treatment_day': 'Treatment day',
      'followup': 'Follow-up appointment',
    };

    return stageDescriptions[stageName] || `${stageName.replace('_', ' ')} stage`;
  }

  isStageRequired(treatmentType: TreatmentType, stageName: string): boolean {
    const requiredStages = this.treatmentStages[treatmentType];
    return requiredStages?.includes(stageName) || false;
  }
}
