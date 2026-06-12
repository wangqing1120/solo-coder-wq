import bcrypt from 'bcryptjs';
import type { User, LeaveBalance, LeaveRecord, Department, LeaveType, LeaveStatus } from '../../../shared/types';

interface MemoryData {
  departments: Department[];
  users: Array<User & { passwordHash: string }>;
  leaveBalances: Array<LeaveBalance & { id: number; userId: number; year: number }>;
  leaveRecords: LeaveRecord[];
  nextUserId: number;
  nextLeaveId: number;
  nextBalanceId: number;
}

let data: MemoryData;

function initMockData(): MemoryData {
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync('123456', salt);

  const departments: Department[] = [
    { id: 1, name: '技术部', managerId: 2 },
    { id: 2, name: '产品部', managerId: 4 },
    { id: 3, name: '人力资源部', managerId: 3 },
  ];

  const users: Array<User & { passwordHash: string }> = [
    {
      id: 1,
      username: 'admin',
      passwordHash,
      name: '系统管理员',
      email: 'admin@company.com',
      role: 'hr',
      departmentId: 3,
      departmentName: '人力资源部',
    },
    {
      id: 2,
      username: 'lisi',
      passwordHash,
      name: '李四',
      email: 'lisi@company.com',
      role: 'manager',
      departmentId: 1,
      departmentName: '技术部',
    },
    {
      id: 3,
      username: 'wanghr',
      passwordHash,
      name: '王HR',
      email: 'wanghr@company.com',
      role: 'hr',
      departmentId: 3,
      departmentName: '人力资源部',
    },
    {
      id: 4,
      username: 'zhaoliu',
      passwordHash,
      name: '赵六',
      email: 'zhaoliu@company.com',
      role: 'manager',
      departmentId: 2,
      departmentName: '产品部',
    },
    {
      id: 5,
      username: 'zhangsan',
      passwordHash,
      name: '张三',
      email: 'zhangsan@company.com',
      role: 'employee',
      departmentId: 1,
      departmentName: '技术部',
    },
    {
      id: 6,
      username: 'wangwu',
      passwordHash,
      name: '王五',
      email: 'wangwu@company.com',
      role: 'employee',
      departmentId: 1,
      departmentName: '技术部',
    },
    {
      id: 7,
      username: 'qianqi',
      passwordHash,
      name: '钱七',
      email: 'qianqi@company.com',
      role: 'employee',
      departmentId: 2,
      departmentName: '产品部',
    },
  ];

  const currentYear = new Date().getFullYear();
  const leaveBalances: Array<LeaveBalance & { id: number; userId: number; year: number }> = [
    { id: 1, userId: 1, year: currentYear, annual: 15, personal: 10, sick: 10, usedAnnual: 2, usedPersonal: 1, usedSick: 0 },
    { id: 2, userId: 2, year: currentYear, annual: 12, personal: 8, sick: 8, usedAnnual: 3, usedPersonal: 0, usedSick: 1 },
    { id: 3, userId: 3, year: currentYear, annual: 15, personal: 10, sick: 10, usedAnnual: 1, usedPersonal: 2, usedSick: 0 },
    { id: 4, userId: 4, year: currentYear, annual: 12, personal: 8, sick: 8, usedAnnual: 0, usedPersonal: 0, usedSick: 0 },
    { id: 5, userId: 5, year: currentYear, annual: 10, personal: 5, sick: 5, usedAnnual: 1, usedPersonal: 0, usedSick: 0 },
    { id: 6, userId: 6, year: currentYear, annual: 10, personal: 5, sick: 5, usedAnnual: 0, usedPersonal: 2, usedSick: 1 },
    { id: 7, userId: 7, year: currentYear, annual: 10, personal: 5, sick: 5, usedAnnual: 2, usedPersonal: 1, usedSick: 0 },
  ];

  const today = new Date();
  const formatDate = (d: Date) => d.toISOString().split('T')[0];
  
  const leaveRecords: LeaveRecord[] = [
    {
      id: 1,
      userId: 5,
      type: 'annual',
      startDate: formatDate(new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000)),
      endDate: formatDate(new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)),
      days: 3,
      reason: '回老家探亲',
      status: 'pending',
      createdAt: formatDate(today),
      applicantName: '张三',
      applicantDepartment: '技术部',
    },
    {
      id: 2,
      userId: 6,
      type: 'personal',
      startDate: formatDate(new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000)),
      endDate: formatDate(new Date(today.getTime() - 9 * 24 * 60 * 60 * 1000)),
      days: 2,
      reason: '处理个人事务',
      status: 'approved',
      createdAt: formatDate(new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000)),
      approverId: 2,
      approverName: '李四',
      approvalComment: '批准',
      approvedAt: formatDate(new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000)),
      applicantName: '王五',
      applicantDepartment: '技术部',
    },
    {
      id: 3,
      userId: 7,
      type: 'sick',
      startDate: formatDate(new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000)),
      endDate: formatDate(new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000)),
      days: 2,
      reason: '身体不适需要休息',
      status: 'pending',
      createdAt: formatDate(today),
      applicantName: '钱七',
      applicantDepartment: '产品部',
    },
    {
      id: 4,
      userId: 5,
      type: 'annual',
      startDate: formatDate(new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)),
      endDate: formatDate(new Date(today.getTime() - 28 * 24 * 60 * 60 * 1000)),
      days: 1,
      reason: '家里有事',
      status: 'rejected',
      createdAt: formatDate(new Date(today.getTime() - 35 * 24 * 60 * 60 * 1000)),
      approverId: 2,
      approverName: '李四',
      approvalComment: '项目关键期，建议改期',
      approvedAt: formatDate(new Date(today.getTime() - 34 * 24 * 60 * 60 * 1000)),
      applicantName: '张三',
      applicantDepartment: '技术部',
    },
  ];

  return {
    departments,
    users,
    leaveBalances,
    leaveRecords,
    nextUserId: 8,
    nextLeaveId: 5,
    nextBalanceId: 8,
  };
}

export function getMemoryStore(): MemoryData {
  if (!data) {
    data = initMockData();
  }
  return data;
}

export function resetMemoryStore(): void {
  data = initMockData();
}

export function findUserByUsername(username: string): (User & { passwordHash: string }) | undefined {
  const store = getMemoryStore();
  return store.users.find((u) => u.username === username);
}

export function findUserById(id: number): (User & { passwordHash: string }) | undefined {
  const store = getMemoryStore();
  return store.users.find((u) => u.id === id);
}

export function getLeaveBalance(userId: number, year: number): LeaveBalance | undefined {
  const store = getMemoryStore();
  const balance = store.leaveBalances.find((b) => b.userId === userId && b.year === year);
  if (balance) {
    const { id: _id, userId: _uid, year: _year, ...rest } = balance;
    return rest;
  }
  return undefined;
}

export function updateLeaveBalance(
  userId: number,
  year: number,
  updates: Partial<LeaveBalance>
): LeaveBalance | null {
  const store = getMemoryStore();
  const index = store.leaveBalances.findIndex((b) => b.userId === userId && b.year === year);
  if (index === -1) return null;

  store.leaveBalances[index] = { ...store.leaveBalances[index], ...updates };
  const { id: _id, userId: _uid, year: _year, ...rest } = store.leaveBalances[index];
  return rest;
}

export function createLeaveRecord(
  record: Omit<LeaveRecord, 'id' | 'createdAt' | 'status'> & { status?: LeaveStatus }
): LeaveRecord {
  const store = getMemoryStore();
  const user = findUserById(record.userId);
  const dept = store.departments.find((d) => d.id === user?.departmentId);

  const newRecord: LeaveRecord = {
    id: store.nextLeaveId++,
    ...record,
    status: record.status || 'pending',
    createdAt: new Date().toISOString().split('T')[0],
    applicantName: user?.name,
    applicantDepartment: dept?.name,
  };

  store.leaveRecords.push(newRecord);
  return newRecord;
}

export function getLeaveRecordsByUser(userId: number): LeaveRecord[] {
  const store = getMemoryStore();
  return store.leaveRecords
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getLeaveRecordById(id: number): LeaveRecord | undefined {
  const store = getMemoryStore();
  return store.leaveRecords.find((r) => r.id === id);
}

export function updateLeaveRecord(id: number, updates: Partial<LeaveRecord>): LeaveRecord | null {
  const store = getMemoryStore();
  const index = store.leaveRecords.findIndex((r) => r.id === id);
  if (index === -1) return null;

  store.leaveRecords[index] = { ...store.leaveRecords[index], ...updates };
  return store.leaveRecords[index];
}

export function getPendingApprovalsByDepartment(departmentId: number): LeaveRecord[] {
  const store = getMemoryStore();
  const deptUsers = store.users.filter((u) => u.departmentId === departmentId).map((u) => u.id);
  return store.leaveRecords
    .filter((r) => r.status === 'pending' && deptUsers.includes(r.userId))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function getAllPendingApprovals(): LeaveRecord[] {
  const store = getMemoryStore();
  return store.leaveRecords
    .filter((r) => r.status === 'pending')
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function getAllDepartments(): Department[] {
  const store = getMemoryStore();
  return store.departments;
}

export function getUsersByDepartment(departmentId?: number): User[] {
  const store = getMemoryStore();
  const currentYear = new Date().getFullYear();
  let users = store.users;
  if (departmentId) {
    users = users.filter((u) => u.departmentId === departmentId);
  }
  return users.map(({ passwordHash: _p, ...user }) => {
    const balance = store.leaveBalances.find((b) => b.userId === user.id && b.year === currentYear);
    const { id: _id, userId: _uid, year: _year, ...balanceData } = balance || { id: 0, userId: user.id, year: currentYear, annual: 0, personal: 0, sick: 0, usedAnnual: 0, usedPersonal: 0, usedSick: 0 };
    return { ...user, leaveBalance: balanceData };
  });
}

export function getCalendarLeaves(startDate: string, endDate: string, departmentId?: number): LeaveRecord[] {
  const store = getMemoryStore();
  let records = store.leaveRecords.filter((r) => {
    if (r.status === 'rejected') return false;
    return r.startDate <= endDate && r.endDate >= startDate;
  });

  if (departmentId) {
    const deptUsers = store.users.filter((u) => u.departmentId === departmentId).map((u) => u.id);
    records = records.filter((r) => deptUsers.includes(r.userId));
  }

  return records;
}

export function getDepartmentById(id: number): Department | undefined {
  const store = getMemoryStore();
  return store.departments.find((d) => d.id === id);
}

export function getAllLeaveRecords(departmentId?: number): LeaveRecord[] {
  const store = getMemoryStore();
  let records = store.leaveRecords;
  if (departmentId) {
    const deptUsers = store.users.filter((u) => u.departmentId === departmentId).map((u) => u.id);
    records = records.filter((r) => deptUsers.includes(r.userId));
  }
  return records.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
