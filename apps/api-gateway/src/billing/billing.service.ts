import { Injectable, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { Invoice, CreateInvoiceInput } from '../graphql/graphql';

@Injectable()
export class BillingService {
  constructor(
    @Inject('BILLING_SERVICE') private readonly billingClient: ClientKafka,
  ) {}

  async getInvoice(id: string): Promise<Invoice> {
    return firstValueFrom(
      this.billingClient.send('invoice.get', { id })
    );
  }

  async getPatientInvoices(patientId: string): Promise<Invoice[]> {
    return firstValueFrom(
      this.billingClient.send('invoice.patient', { patientId })
    );
  }

  async createInvoice(input: CreateInvoiceInput, createdBy: string): Promise<Invoice> {
    return firstValueFrom(
      this.billingClient.send('invoice.create', { ...input, createdBy })
    );
  }

  async processPayment(invoiceId: string, paymentMethod: string, userId: string): Promise<Invoice> {
    return firstValueFrom(
      this.billingClient.send('payment.process', { invoiceId, paymentMethod, userId })
    );
  }
}
