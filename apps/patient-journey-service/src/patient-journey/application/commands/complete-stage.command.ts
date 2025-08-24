export class CompleteStageCommand {
  constructor(
    public readonly journeyId: string,
    public readonly stageName: string,
    public readonly stageData: Record<string, any> = {},
    public readonly notes?: string,
  ) {}
}
