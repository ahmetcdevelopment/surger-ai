export class GetClinicQuery {
  constructor(public readonly id: string) {}
}

export class GetClinicsQuery {
  constructor(
    public readonly status?: string,
    public readonly limit?: number,
    public readonly offset?: number,
  ) {}
}
