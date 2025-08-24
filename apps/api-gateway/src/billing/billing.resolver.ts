import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { Inject, UseGuards } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@aesthetic-clinic-crm/shared/domain';
import { Invoice, CreateInvoiceInput } from '../graphql/graphql';

@Resolver('Billing')
export class BillingResolver {
  constructor(
    @Inject('BILLING_SERVICE') private readonly billingClient: ClientKafka,
    private readonly billingService: BillingService,
  ) {}

  @Query('invoice')
  @UseGuards(JwtAuthGuard)
  async invoice(@Args('id') id: string): Promise<Invoice> {
    return this.billingService.getInvoice(id);
  }

  @Query('patientInvoices')
  @UseGuards(JwtAuthGuard)
  async patientInvoices(@Args('patientId') patientId: string): Promise<Invoice[]> {
    return this.billingService.getPatientInvoices(patientId);
  }

  @Mutation('createInvoice')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONSULTANT)
  async createInvoice(
    @Args('input') input: CreateInvoiceInput,
    @Context() context: any,
  ): Promise<Invoice> {
    const createdBy = context.req.user?.id;
    return this.billingService.createInvoice(input, createdBy);
  }

  @Mutation('processPayment')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONSULTANT, UserRole.PATIENT)
  async processPayment(
    @Args('invoiceId') invoiceId: string,
    @Args('paymentMethod') paymentMethod: string,
    @Context() context: any,
  ): Promise<Invoice> {
    const userId = context.req.user?.id;
    return this.billingService.processPayment(invoiceId, paymentMethod, userId);
  }
}
