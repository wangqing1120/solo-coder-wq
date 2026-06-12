import { Request, Response } from 'express';
import { login } from '../services/authService';

export async function loginController(req: Request, res: Response): Promise<void> {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({ message: '用户名和密码不能为空' });
      return;
    }

    const result = await login(username, password);

    if (!result) {
      res.status(401).json({ message: '用户名或密码错误' });
      return;
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: '登录失败' });
  }
}

export function getProfileController(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: '未认证' });
    return;
  }

  res.json({
    userId: req.user.userId,
    username: req.user.username,
    role: req.user.role,
    name: req.user.name,
    email: req.user.email,
  });
}
