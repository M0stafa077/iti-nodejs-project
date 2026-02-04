import jwt from 'jsonwebtoken';
import type { IJwtPayload } from '../types/index';

function parseExpiresIn(value: string): number {
  const match = value.match(/^(\d+)([smhd])$/);

  if (!match) {
    const num = parseInt(value, 10);
    if (!isNaN(num)) {
      return num;
    }
    throw new Error(
      `Invalid JWT_EXPIRES_IN format: ${value}. Use format like "1d", "2h", "30m", or seconds.`
    );
  }

  const num = parseInt(match[1]!, 10);
  const unit = match[2];

  switch (unit) {
    case 's':
      return num;
    case 'm':
      return num * 60;
    case 'h':
      return num * 60 * 60;
    case 'd':
      return num * 60 * 60 * 24;
    default:
      throw new Error(`Invalid time unit: ${unit}`);
  }
}

export const signAccessToken = (
  payload: Omit<IJwtPayload, 'iat' | 'exp'>
): string => {
  const accessSecret = process.env.JWT_SECRET;
  const accessExpiresIn = process.env.JWT_EXPIRES_IN;

  if (!accessSecret) {
    throw new Error('JWT_SECRET environment variable is not defined');
  }

  if (!accessExpiresIn) {
    throw new Error('JWT_EXPIRES_IN environment variable is not defined');
  }

  const expiresInSeconds = parseExpiresIn(accessExpiresIn);

  return jwt.sign(payload, accessSecret, { expiresIn: expiresInSeconds });
};

export const verifyAccessToken = (token: string): Promise<IJwtPayload> => {
  const accessSecret = process.env.JWT_SECRET;

  if (!accessSecret) {
    throw new Error('JWT_SECRET environment variable is not defined');
  }

  return new Promise((resolve, reject) => {
    jwt.verify(token, accessSecret, (err, decoded) => {
      if (err) {
        reject(err);
      } else {
        resolve(decoded as IJwtPayload);
      }
    });
  });
};
