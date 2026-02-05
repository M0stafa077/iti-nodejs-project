import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { ApiResponse, signAccessToken, AppError } from '../utils/index';
import { authService, userService } from '../services/index';
import { sendWelcomeEmail } from '@/services/mail.service';

export async function signup(req: Request, res: Response): Promise<Response> {
  const { name, email, password, age } = req.body as {
    name: string;
    email: string;
    password: string;
    age: number;
  };

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await authService.signup({
    name,
    email,
    password: hashedPassword,
    age
  });

  const accessToken = signAccessToken({ id: user._id.toString(), role: user.role });

  await sendWelcomeEmail({ name: user.name, email: user.email });

  return ApiResponse.success(
    res,
    { user: user.toJSON(), accessToken },
    'User created successfully'
  );
}

export async function login(req: Request, res: Response): Promise<Response> {
  const { email, password } = req.body as { email: string; password: string };

  const user = await userService.findByEmail(email);

  if (!user) {
    throw AppError.notFound('User not found');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw AppError.unauthorized('Invalid credentials');
  }

  const accessToken = signAccessToken({ id: user._id.toString(), role: user.role });

  return ApiResponse.success(
    res,
    { user: user.toJSON(), accessToken },
    'User logged in successfully'
  );
}
