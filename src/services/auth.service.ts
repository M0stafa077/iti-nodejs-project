import { User } from '../models/index';
import type { IUser, IUserInput } from '../types/index';

export async function signup(userData: IUserInput): Promise<IUser> {
  const { name, email, password, age } = userData;

  const newUser = await User.create({ name, email, password, age });

  return newUser;
}
