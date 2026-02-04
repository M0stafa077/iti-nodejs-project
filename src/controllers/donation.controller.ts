import type { Request, Response } from 'express';
import { ApiResponse, AppError } from '../utils/index';
import { donationService } from '../services/index';
import type { IKashierWebhookData } from '../types/index';

export async function createDonation(
  req: Request,
  res: Response
): Promise<Response> {
  const { amount } = req.body as { amount: number };

  try {
    const { sessionURL } = await donationService.createPaymentSession(amount);

    return ApiResponse.success(res, { sessionURL }, 'Payment session created');
  } catch {
    throw AppError.serverError('Payment gateway is unavailable');
  }
}

interface WebhookRequestBody {
  data: IKashierWebhookData;
  event: string;
  [key: string]: unknown;
}

export async function webhook(req: Request, res: Response): Promise<Response> {
  const body = req.body as WebhookRequestBody;
  const { data } = body;

  const signature = req.headers['x-kashier-signature'] as string | undefined;

  if (!signature) {
    throw AppError.badRequest('Missing webhook signature');
  }

  const isValid = await donationService.handleWebhook(data, signature);

  if (!isValid) {
    throw AppError.badRequest('Invalid webhook signature');
  }

  await donationService.updateDonationStatus(body);

  return ApiResponse.success(res, null, 'Webhook processed successfully');
}
