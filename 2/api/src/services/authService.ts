import bcrypt from 'bcryptjs';
import { findUserByUsername } from '../store/memoryStore';
import { generateToken } from '../utils/jwt';
import type { LoginResponse } from '../../../shared/types';

export async function login(username: string, password: string): Promise<LoginResponse | null> {
  const user = findUserByUsername(username);

  if (!user) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);

  if (!isValid) {
    return null;
  }

  const token = generateToken({
    id: user.id,
    username: user.username,
    role: user.role,
  });

  const { passwordHash: _p, ...userWithoutPassword } = user;

  return {
    token,
    user: userWithoutPassword,
  };
}
