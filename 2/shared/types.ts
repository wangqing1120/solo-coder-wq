export type UserRole = 'employee' | 'manager' | 'hr';

export type LeaveType = 'annual' | 'personal' | 'sick';

export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId: number;
  departmentName?: string;
  leaveBalance?: LeaveBalance;
}

export interface LeaveBalance {
  annual: number;
  personal: number;
  sick: number;
  usedAnnual: number;
  usedPersonal: number;
  usedSick: number;
}

export interface LeaveRecord {
  id: number;
  userId: number;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  createdAt: string;
  approverId?: number;
  approverName?: string;
  approvalComment?: string;
  approvedAt?: string;
  applicantName?: string;
  applicantDepartment?: string;
}

export interface Department {
  id: number;
  name: string;
  managerId?: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ApplyLeaveRequest {
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface ApprovalActionRequest {
  action: 'approve' | 'reject';
  comment?: string;
}

export interface CalendarLeave {
  id: number;
  userId: number;
  userName: string;
  department: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  status: LeaveStatus;
}
