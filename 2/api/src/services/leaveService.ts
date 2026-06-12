import {
  getLeaveBalance,
  updateLeaveBalance,
  createLeaveRecord,
  getLeaveRecordsByUser,
  getLeaveRecordById,
  updateLeaveRecord,
  findUserById,
  getPendingApprovalsByDepartment,
  getAllPendingApprovals,
  getCalendarLeaves,
  getAllLeaveRecords,
  getUsersByDepartment,
  getAllDepartments,
  getDepartmentById,
} from '../store/memoryStore';
import { calculateLeaveDays, getCurrentYear } from '../utils/dateUtils';
import { sendLeaveStatusEmail } from '../utils/emailService';
import type {
  LeaveBalance,
  LeaveRecord,
  LeaveType,
  CalendarLeave,
  User,
  Department,
} from '../../../shared/types';

export function getLeaveBalanceService(userId: number): LeaveBalance | null {
  const year = getCurrentYear();
  const balance = getLeaveBalance(userId, year);
  return balance || null;
}

export function applyLeaveService(
  userId: number,
  type: LeaveType,
  startDate: string,
  endDate: string,
  reason: string
): { success: boolean; message: string; record?: LeaveRecord } {
  const days = calculateLeaveDays(startDate, endDate);

  if (days <= 0) {
    return { success: false, message: '请假天数必须大于0' };
  }

  const year = getCurrentYear();
  const balance = getLeaveBalance(userId, year);

  if (!balance) {
    return { success: false, message: '未找到假期余额信息' };
  }

  const remainingKey = type as keyof LeaveBalance;
  const usedKey = `used${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof LeaveBalance;

  const remaining = (balance[remainingKey] as number) - (balance[usedKey] as number);

  if (remaining < days) {
    return { success: false, message: '假期余额不足' };
  }

  const record = createLeaveRecord({
    userId,
    type,
    startDate,
    endDate,
    days,
    reason,
  });

  return { success: true, message: '申请提交成功', record };
}

export function getLeaveRecordsService(userId: number): LeaveRecord[] {
  return getLeaveRecordsByUser(userId);
}

export function getPendingApprovalsService(user: {
  role: string;
  departmentId: number;
}): LeaveRecord[] {
  if (user.role === 'hr') {
    return getAllPendingApprovals();
  }
  if (user.role === 'manager') {
    return getPendingApprovalsByDepartment(user.departmentId);
  }
  return [];
}

export function approveLeaveService(
  leaveId: number,
  approverId: number,
  approverName: string,
  comment?: string
): { success: boolean; message: string; record?: LeaveRecord } {
  const record = getLeaveRecordById(leaveId);

  if (!record) {
    return { success: false, message: '请假记录不存在' };
  }

  if (record.status !== 'pending') {
    return { success: false, message: '该请假申请已被审批' };
  }

  const year = getCurrentYear();
  const balance = getLeaveBalance(record.userId, year);

  if (!balance) {
    return { success: false, message: '未找到假期余额信息' };
  }

  const usedKey = `used${record.type.charAt(0).toUpperCase() + record.type.slice(1)}` as keyof LeaveBalance;
  const currentUsed = balance[usedKey] as number;

  updateLeaveBalance(record.userId, year, {
    [usedKey]: currentUsed + record.days,
  });

  const updatedRecord = updateLeaveRecord(leaveId, {
    status: 'approved',
    approverId,
    approverName,
    approvalComment: comment,
    approvedAt: new Date().toISOString().split('T')[0],
  });

  if (updatedRecord) {
    const user = findUserById(record.userId);
    if (user) {
      sendLeaveStatusEmail(
        user.email,
        user.name,
        record.type,
        record.startDate,
        record.endDate,
        record.days,
        'approved',
        comment
      );
    }
  }

  return { success: true, message: '审批通过', record: updatedRecord || undefined };
}

export function rejectLeaveService(
  leaveId: number,
  approverId: number,
  approverName: string,
  comment?: string
): { success: boolean; message: string; record?: LeaveRecord } {
  const record = getLeaveRecordById(leaveId);

  if (!record) {
    return { success: false, message: '请假记录不存在' };
  }

  if (record.status !== 'pending') {
    return { success: false, message: '该请假申请已被审批' };
  }

  const updatedRecord = updateLeaveRecord(leaveId, {
    status: 'rejected',
    approverId,
    approverName,
    approvalComment: comment,
    approvedAt: new Date().toISOString().split('T')[0],
  });

  if (updatedRecord) {
    const user = findUserById(record.userId);
    if (user) {
      sendLeaveStatusEmail(
        user.email,
        user.name,
        record.type,
        record.startDate,
        record.endDate,
        record.days,
        'rejected',
        comment
      );
    }
  }

  return { success: true, message: '已拒绝', record: updatedRecord || undefined };
}

export function getCalendarLeavesService(
  startDate: string,
  endDate: string,
  user: { role: string; departmentId: number; userId: number },
  scope?: string
): CalendarLeave[] {
  let departmentId: number | undefined;

  if (user.role === 'employee') {
    const leaves = getCalendarLeaves(startDate, endDate);
    return leaves
      .filter((l) => l.userId === user.userId)
      .map((r) => ({
        id: r.id,
        userId: r.userId,
        userName: r.applicantName || '',
        department: r.applicantDepartment || '',
        type: r.type,
        startDate: r.startDate,
        endDate: r.endDate,
        days: r.days,
        status: r.status,
      }));
  } else if (user.role === 'manager' && scope !== 'all') {
    departmentId = user.departmentId;
  }

  const leaves = getCalendarLeaves(startDate, endDate, departmentId);

  return leaves.map((r) => ({
    id: r.id,
    userId: r.userId,
    userName: r.applicantName || '',
    department: r.applicantDepartment || '',
    type: r.type,
    startDate: r.startDate,
    endDate: r.endDate,
    days: r.days,
    status: r.status,
  }));
}

export function getAllLeaveRecordsService(user: {
  role: string;
  departmentId: number;
}): LeaveRecord[] {
  if (user.role === 'hr') {
    return getAllLeaveRecords();
  }
  if (user.role === 'manager') {
    return getAllLeaveRecords(user.departmentId);
  }
  return getLeaveRecordsByUser(0);
}

export function getUsersService(user: { role: string; departmentId: number }, departmentId?: number): User[] {
  if (user.role === 'hr') {
    return getUsersByDepartment(departmentId);
  }
  if (user.role === 'manager') {
    return getUsersByDepartment(user.departmentId);
  }
  return [];
}

export function getDepartmentsService(): Department[] {
  return getAllDepartments();
}

export function updateUserBalanceService(
  userId: number,
  updates: { annual?: number; personal?: number; sick?: number }
): { success: boolean; message: string; balance?: LeaveBalance } {
  const year = getCurrentYear();
  const balance = getLeaveBalance(userId, year);

  if (!balance) {
    return { success: false, message: '未找到用户假期余额' };
  }

  const updatedBalance = updateLeaveBalance(userId, year, {
    ...(updates.annual !== undefined && { annual: updates.annual }),
    ...(updates.personal !== undefined && { personal: updates.personal }),
    ...(updates.sick !== undefined && { sick: updates.sick }),
  });

  return { success: true, message: '更新成功', balance: updatedBalance || undefined };
}

export function getDepartmentByIdService(id: number): Department | undefined {
  return getDepartmentById(id);
}
