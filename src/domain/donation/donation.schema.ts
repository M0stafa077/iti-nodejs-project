import { z } from 'zod';

export const donationStatusEnum = z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']);

export const donationSchema = z.object({
  sessionId: z.string(),
  orderId: z.string(),
  amount: z.number(),
  status: donationStatusEnum.default('PENDING'),
  sessionURL: z.string().optional(),
  webhookData: z.record(z.unknown()).optional()
});

export const kashierSessionSchema = z.object({
  _id: z.string(),
  sessionUrl: z.string(),
  paymentParams: z.object({
    order: z.string(),
    amount: z.union([z.number(), z.string()])
  })
});

export const kashierWebhookDataSchema = z
  .object({
    merchantOrderId: z.string(),
    transactionId: z.string(),
    redirectUrl: z.string(),
    status: z.string(),
    signatureKeys: z.array(z.string())
  })
  .catchall(z.unknown());
