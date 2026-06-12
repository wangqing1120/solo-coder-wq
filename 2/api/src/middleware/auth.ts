import { Request, Response, NextFunction } from 'express';
import { verifyToken, type JwtPayload } from '../utils/jwt';
import { findUserById } from '../store/memoryStore';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & { departmentId: number; name: string; email: string };
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: '未提供认证令牌' });
    return;
  }

  try {
    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    const user = findUserById(decoded.userId);
    if (!user) {
      res.status(401).json({ message: '用户不存在' });
      return;
    }

    req.user = {
      ...decoded,
      departmentId: user.departmentId,
      name: user.name,
      email: user.email,
    };

    next();
  } catch (error) {
    res.status(401).json({ message: '认证令牌无效或已过期' });
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: '未认证' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: '权限不足' });
      return;
    }

    next();
  };
}
