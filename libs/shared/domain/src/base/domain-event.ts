export abstract class DomainEvent {
  public readonly occurredOn: Date;
  public readonly eventId: string;
  private _isMarkedForDispatch: boolean = false;

  constructor(eventId?: string) {
    this.occurredOn = new Date();
    this.eventId = eventId || this.generateEventId();
  }

  public markForDispatch(): void {
    this._isMarkedForDispatch = true;
  }

  public isMarkedForDispatch(): boolean {
    return this._isMarkedForDispatch;
  }

  private generateEventId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  public abstract getAggregateId(): string;
}
