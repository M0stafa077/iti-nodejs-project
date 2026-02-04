import mongoose, { Schema, type Model } from 'mongoose';
import type { IDonation, DonationStatus } from '../types/index';

const DONATION_STATUSES: DonationStatus[] = [
  'PENDING',
  'PAID',
  'FAILED',
  'REFUNDED'
];

const donationSchema = new Schema<IDonation>(
  {
    sessionId: {
      type: String,
      required: true
    },
    orderId: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: DONATION_STATUSES,
      default: 'PENDING'
    },
    sessionURL: {
      type: String
    },
    webhookData: {
      type: Schema.Types.Mixed
    }
  },
  {
    timestamps: true
  }
);

donationSchema.index({ orderId: 1 });
donationSchema.index({ status: 1 });

export const Donation: Model<IDonation> = mongoose.model<IDonation>(
  'Donation',
  donationSchema
);
