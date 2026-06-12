import { useState, useEffect } from 'react';
import { Users, Edit3, Save, X } from 'lucide-react';
import { leaveApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import type { User, Department, LeaveBalance } from '../../shared/types';

export default function UserManagement() {
  const { user } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editBalance, setEditBalance] = useState<LeaveBalance | null>(null);
  const [deptFilter, setDeptFilter] = useState<number | undefined>();

  useEffect(() => {
    loadData();
  }, [deptFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [u, d] = await Promise.all([
        leaveApi.getUsers(deptFilter),
        leaveApi.getDepartments(),
      ]);
      setUsers(u);
      setDepartments(d);
    } catch (err) {
      console.error('加载数据失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditBalance = (u: User) => {
    setEditingId(u.id);
    setEditBalance(u.leaveBalance);
  };

  const handleSaveBalance = async (userId: number) => {
    if (!editBalance) return;
    try {
      await leaveApi.updateBalance(userId, {
        annual: editBalance.annual,
        personal: editBalance.personal,
        sick: editBalance.sick,
      });
      setEditingId(null);
      setEditBalance(null);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || '更新失败');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditBalance(null);
  };

  const roleMap: Record<string, { label: string; className: string }> = {
    employee: { label: '员工', className: 'bg-gray-100 text-gray-700' },
    manager: { label: '经理', className: 'bg-blue-100 text-blue-700' },
    hr: { label: 'HR', className: 'bg-purple-100 text-purple-700' },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">用户管理</h1>
        <select
          value={deptFilter || ''}
          onChange={(e) => setDeptFilter(e.target.value ? parseInt(e.target.value) : undefined)}
          className="input-field w-auto"
        >
          <option value="">全部部门</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse h-20 bg-gray-100 rounded-xl" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">
          <Users className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p>暂无用户数据</p>
        </div>
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <div key={u.id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-700">
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{u.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${roleMap[u.role].className}`}>
                        {roleMap[u.role].label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {u.departmentName} · {u.email}
                    </p>
                  </div>
                </div>

                {u.leaveBalance && (
                  <div className="flex items-center gap-6">
                    {editingId === u.id && editBalance ? (
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">年假</span>
                          <input
                            type="number"
                            value={editBalance.annual}
                            onChange={(e) =>
                              setEditBalance({ ...editBalance, annual: Number(e.target.value) })
                            }
                            className="input-field w-16 text-center py-1"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">事假</span>
                          <input
                            type="number"
                            value={editBalance.personal}
                            onChange={(e) =>
                              setEditBalance({ ...editBalance, personal: Number(e.target.value) })
                            }
                            className="input-field w-16 text-center py-1"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">病假</span>
                          <input
                            type="number"
                            value={editBalance.sick}
                            onChange={(e) =>
                              setEditBalance({ ...editBalance, sick: Number(e.target.value) })
                            }
                            className="input-field w-16 text-center py-1"
                          />
                        </div>
                        <button
                          onClick={() => handleSaveBalance(u.id)}
                          className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="p-1.5 text-gray-400 hover:bg-gray-50 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-4 text-sm">
                        <div className="text-center">
                          <p className="text-xs text-gray-400">年假</p>
                          <p className="font-semibold text-blue-600">
                            {u.leaveBalance.annual - u.leaveBalance.usedAnnual}/{u.leaveBalance.annual}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-400">事假</p>
                          <p className="font-semibold text-amber-600">
                            {u.leaveBalance.personal - u.leaveBalance.usedPersonal}/{u.leaveBalance.personal}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-400">病假</p>
                          <p className="font-semibold text-emerald-600">
                            {u.leaveBalance.sick - u.leaveBalance.usedSick}/{u.leaveBalance.sick}
                          </p>
                        </div>
                        {user?.role === 'hr' && (
                          <button
                            onClick={() => handleEditBalance(u)}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
