import type { CurrencyCode } from "@/lib/currency/config";
import type { PaymentStatus } from "@/types/domain.types";

export type PaymentGatewayCode = "demo" | "stripe" | "other";

export interface CreatePaymentIntentInput {
  bookingId: string;
  bookingReference: string;
  amount: number;
  currency: CurrencyCode;
  customerEmail: string;
  idempotencyKey: string;
  metadata?: Record<string, string>;
}

export interface CreatePaymentIntentResult {
  gatewayCode: PaymentGatewayCode;
  externalPaymentId: string;
  clientSecret?: string;
  checkoutUrl?: string;
  status: PaymentStatus;
  isDemoPayment: boolean;
}

export interface RefundPaymentInput {
  externalPaymentId: string;
  amount: number;
  currency: CurrencyCode;
  reason?: string;
  idempotencyKey: string;
}

export interface RefundPaymentResult {
  externalRefundId: string;
  status: "pending" | "succeeded" | "failed";
}

export interface VerifiedWebhookEvent {
  externalEventId: string;
  eventType: string;
  externalPaymentId: string;
  paymentStatus: PaymentStatus;
  processingFee?: number;
  rawPayload: Record<string, unknown>;
}

export interface PaymentGatewayAdapter {
  readonly gatewayCode: PaymentGatewayCode;
  readonly isLive: boolean;

  createPaymentIntent(
    input: CreatePaymentIntentInput
  ): Promise<CreatePaymentIntentResult>;

  refundPayment(input: RefundPaymentInput): Promise<RefundPaymentResult>;

  verifyWebhookSignature(
    rawBody: string,
    signatureHeader: string
  ): Promise<VerifiedWebhookEvent>;
}