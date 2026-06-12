import api from './client';
import type {
  LoginRequest,
  LoginResponse,
  LeaveBalance,
  LeaveRecord,
  ApplyLeaveRequest,
  CalendarLeave,
  User,
  Department,
} from '../../shared/types';

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<LoginResponse>('/auth/login', data).then((res) => res.data),
  profile: () => api.get('/auth/profile').then((res) => res.data),
};

export const leaveApi = {
  getBalance: () =>
    api.get<LeaveBalance>('/leave/balance').then((res) => res.data),
  apply: (data: ApplyLeaveRequest) =>
    api.post('/leave/apply', data).then((res) => res.data),
  getRecords: () =>
    api.get<LeaveRecord[]>('/leave/records').then((res) => res.data),
  getAllRecords: () =>
    api.get<LeaveRecord[]>('/leave/records/all').then((res) => res.data),
  getPendingApprovals: () =>
    api.get<LeaveRecord[]>('/leave/approval/pending').then((res) => res.data),
  approve: (id: number, comment?: string) =>
    api.post(`/leave/approval/${id}/approve`, { comment }).then((res) => res.data),
  reject: (id: number, comment?: string) =>
    api.post(`/leave/approval/${id}/reject`, { comment }).then((res) => res.data),
  getCalendar: (start: string, end: string, scope?: string) =>
    api.get<CalendarLeave[]>('/leave/calendar', { params: { start, end, scope } }).then((res) => res.data),
  getUsers: (departmentId?: number) =>
    api.get<User[]>('/leave/users', { params: { departmentId } }).then((res) => res.data),
  getDepartments: () =>
    api.get<Department[]>('/leave/departments').then((res) => res.data),
  updateBalance: (id: number, data: Partial<LeaveBalance>) =>
    api.put(`/leave/users/${id}/balance`, data).then((res) => res.data),
};
