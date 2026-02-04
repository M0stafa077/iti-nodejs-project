import axios, { type AxiosInstance } from 'axios';
import crypto from 'crypto';
import _ from 'underscore';
import querystring from 'querystring';
import { Donation } from '../models/index';
import { AppError } from '../utils/index';
import type {
  IDonation,
  IDonationInput,
  IKashierSession,
  IKashierWebhookData
} from '../types/index';

let kashierApiClient: AxiosInstance | null = null;

export const getKashierApiClient = (): AxiosInstance => {
  if (!kashierApiClient) {
    const baseURL = process.env.KASHIER_URL;
    const apiKey = process.env.KASHIER_API_KEY;
    const secretKey = process.env.KASHIER_SECRET_KEY;

    if (!baseURL || !apiKey || !secretKey) {
      throw new Error('Kashier API configuration is missing');
    }

    kashierApiClient = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
        Authorization: secretKey,
        'api-key': apiKey
      }
    });
  }

  return kashierApiClient;
};

export async function saveDonation(
  donationData: IDonationInput
): Promise<IDonation> {
  const donation = new Donation(donationData);
  return await donation.save();
}

export async function createPaymentSessionFromProvider(
  amount: number
): Promise<IKashierSession> {
  const orderId = `don-${Date.now()}`;
  const apiClient = getKashierApiClient();

  const webhookUrl = process.env.KASHIER_WEBHOOK_URL;
  const merchantId = process.env.KASHIER_MERCHANT_ID;

  if (!webhookUrl || !merchantId) {
    throw new Error('Kashier webhook URL or merchant ID is missing');
  }

  try {
    const response = await apiClient.post<IKashierSession>('/payment/sessions', {
      paymentType: 'credit',
      amount: amount.toString(),
      currency: 'EGP',
      order: orderId,
      display: 'en',
      allowedMethods: 'card,wallet',
      merchantRedirect: 'https://unsmirking-shondra-unveraciously.ngrok-free.dev',
      redirectMethod: null,
      failureRedirect: false,
      iframeBackgroundColor: '#FFFFFF',
      merchantId,
      brandColor: '#4a7042ff',
      defaultMethod: 'card',
      description: 'Donation',
      manualCapture: false,
      saveCard: 'none',
      interactionSource: 'ECOMMERCE',
      enable3DS: true,
      serverWebhook: webhookUrl,
      notes: 'LOL LOL LOL LOL'
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log('Kashier API Error:', error.response?.data);
    }
    throw error;
  }
}

interface PaymentSessionResult {
  sessionURL: string;
}

export async function createPaymentSession(
  amount: number
): Promise<PaymentSessionResult> {
  const session = await createPaymentSessionFromProvider(amount);

  await saveDonation({
    sessionId: session._id,
    orderId: session.paymentParams.order,
    amount: session.paymentParams.amount,
    sessionURL: session.sessionUrl
  });

  return { sessionURL: session.sessionUrl };
}

export async function handleWebhook(
  data: IKashierWebhookData,
  signatureHeader: string
): Promise<boolean> {
  await Donation.findOneAndUpdate(
    { orderId: data.merchantOrderId },
    { webhookData: data }
  );

  const sortedKeys = [...data.signatureKeys].sort();
  const signaturePayload = _.pick(data, sortedKeys);
  const queryStringPayload = querystring.stringify(
    signaturePayload as Record<string, string>
  );

  const apiKey = process.env.KASHIER_API_KEY;
  if (!apiKey) {
    throw new Error('Kashier API key is missing');
  }

  const hmac = crypto.createHmac('sha256', apiKey);
  hmac.update(queryStringPayload);
  const generatedSignature = hmac.digest('hex');

  const isValid = generatedSignature === signatureHeader;

  if (!isValid) {
    return false;
  }

  await Donation.findOneAndUpdate(
    { orderId: data.merchantOrderId },
    {
      status: data.status,
      sessionId: data.transactionId,
      sessionURL: data.redirectUrl,
      webhookData: data
    }
  );

  return true;
}

interface WebhookBody {
  data: IKashierWebhookData;
  event: string;
  [key: string]: unknown;
}

export async function updateDonationStatus(body: WebhookBody): Promise<IDonation> {
  const { data } = body;

  const donation = await Donation.findOne({ orderId: data.merchantOrderId });

  if (!donation) {
    throw AppError.notFound('Donation not found');
  }

  const status = data.status === 'SUCCESS' ? 'PAID' : 'FAILED';

  donation.status = status;
  donation.webhookData = body;
  await donation.save();

  return donation;
}
