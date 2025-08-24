export class GetAppointmentsQuery {
  constructor(
    public readonly page: number = 1,
    public readonly limit: number = 10,
    public readonly patientId?: string,
    public readonly doctorId?: string,
    public readonly clinicId?: string,
  ) {}
}
