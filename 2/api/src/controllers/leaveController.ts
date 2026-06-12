import { Request, Response } from 'express';
import {
  getLeaveBalanceService,
  applyLeaveService,
  getLeaveRecordsService,
  getPendingApprovalsService,
  approveLeaveService,
  rejectLeaveService,
  getCalendarLeavesService,
  getAllLeaveRecordsService,
  getUsersService,
  getDepartmentsService,
  updateUserBalanceService,
} from '../services/leaveService';
import type { LeaveType } from '../../../shared/types';

export function getLeaveBalanceController(req: Request, res: Response): void {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: '未认证' });
      return;
    }

    const balance = getLeaveBalanceService(userId);
    if (!balance) {
      res.status(404).json({ message: '未找到假期余额' });
      return;
    }

    res.json(balance);
  } catch (error) {
    res.status(500).json({ message: '获取假期余额失败' });
  }
}

export function applyLeaveController(req: Request, res: Response): void {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: '未认证' });
      return;
    }

    const { type, startDate, endDate, reason } = req.body;

    if (!type || !startDate || !endDate || !reason) {
      res.status(400).json({ message: '请填写完整的请假信息' });
      return;
    }

    const result = applyLeaveService(userId, type as LeaveType, startDate, endDate, reason);

    if (!result.success) {
      res.status(400).json({ message: result.message });
      return;
    }

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: '提交请假申请失败' });
  }
}

export function getLeaveRecordsController(req: Request, res: Response): void {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: '未认证' });
      return;
    }

    const records = getLeaveRecordsService(userId);
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: '获取请假记录失败' });
  }
}

export function getAllLeaveRecordsController(req: Request, res: Response): void {
  try {
    if (!req.user) {
      res.status(401).json({ message: '未认证' });
      return;
    }

    const records = getAllLeaveRecordsService({
      role: req.user.role,
      departmentId: req.user.departmentId,
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: '获取请假记录失败' });
  }
}

export function getPendingApprovalsController(req: Request, res: Response): void {
  try {
    if (!req.user) {
      res.status(401).json({ message: '未认证' });
      return;
    }

    const records = getPendingApprovalsService({
      role: req.user.role,
      departmentId: req.user.departmentId,
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: '获取待审批列表失败' });
  }
}

export function approveLeaveController(req: Request, res: Response): void {
  try {
    if (!req.user) {
      res.status(401).json({ message: '未认证' });
      return;
    }

    const { id } = req.params;
    const { comment } = req.body;
    const leaveId = parseInt(id);

    const result = approveLeaveService(leaveId, req.user.userId, req.user.name, comment);

    if (!result.success) {
      res.status(400).json({ message: result.message });
      return;
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: '审批操作失败' });
  }
}

export function rejectLeaveController(req: Request, res: Response): void {
  try {
    if (!req.user) {
      res.status(401).json({ message: '未认证' });
      return;
    }

    const { id } = req.params;
    const { comment } = req.body;
    const leaveId = parseInt(id);

    const result = rejectLeaveService(leaveId, req.user.userId, req.user.name, comment);

    if (!result.success) {
      res.status(400).json({ message: result.message });
      return;
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: '审批操作失败' });
  }
}

export function getCalendarLeavesController(req: Request, res: Response): void {
  try {
    if (!req.user) {
      res.status(401).json({ message: '未认证' });
      return;
    }

    const { start, end, scope } = req.query;

    if (!start || !end) {
      res.status(400).json({ message: '请提供日期范围' });
      return;
    }

    const leaves = getCalendarLeavesService(
      start as string,
      end as string,
      { role: req.user.role, departmentId: req.user.departmentId, userId: req.user.userId },
      scope as string
    );

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: '获取日历数据失败' });
  }
}

export function getUsersController(req: Request, res: Response): void {
  try {
    if (!req.user) {
      res.status(401).json({ message: '未认证' });
      return;
    }

    const { departmentId } = req.query;
    const users = getUsersService(
      { role: req.user.role, departmentId: req.user.departmentId },
      departmentId ? parseInt(departmentId as string) : undefined
    );
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: '获取用户列表失败' });
  }
}

export function getDepartmentsController(_req: Request, res: Response): void {
  try {
    const departments = getDepartmentsService();
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: '获取部门列表失败' });
  }
}

export function updateUserBalanceController(req: Request, res: Response): void {
  try {
    if (!req.user || req.user.role !== 'hr') {
      res.status(403).json({ message: '权限不足' });
      return;
    }

    const { id } = req.params;
    const userId = parseInt(id);
    const updates = req.body;

    const result = updateUserBalanceService(userId, updates);

    if (!result.success) {
      res.status(400).json({ message: result.message });
      return;
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: '更新假期余额失败' });
  }
}
