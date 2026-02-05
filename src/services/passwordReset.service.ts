import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { User } from '../models/index';
import type { IUser } from '../types/index';

const RESET_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes
const BCRYPT_ROUNDS = 12;

function hashToken(plainToken: string): string {
  return crypto.createHash('sha256').update(plainToken).digest('hex');
}

export function generateResetToken(): { plainToken: string; hashedToken: string } {
  const plainToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashToken(plainToken);
  return { plainToken, hashedToken };
}

export async function saveResetToken(
  userId: string,
  plainToken: string
): Promise<IUser | null> {
  const hashedToken = hashToken(plainToken);
  const passwordResetExpires = new Date(Date.now() + RESET_EXPIRY_MS);

  return await User.findByIdAndUpdate(
    userId,
    { passwordResetToken: hashedToken, passwordResetExpires },
    { new: true, runValidators: true }
  );
}

export async function verifyResetToken(plainToken: string): Promise<IUser | null> {
  const hashedToken = hashToken(plainToken);
  const now = new Date();

  return await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: now }
  });
}

export async function resetPassword(
  plainToken: string,
  newPassword: string
): Promise<IUser | null> {
  const user = await verifyResetToken(plainToken);
  if (!user) return null;

  const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

  const updated = await User.findByIdAndUpdate(
    user._id,
    {
      password: hashedPassword,
      $unset: { passwordResetToken: 1, passwordResetExpires: 1 }
    },
    { new: true, runValidators: true }
  );

  return updated;
}

export const passwordResetService = {
  generateResetToken,
  saveResetToken,
  verifyResetToken,
  resetPassword
};
