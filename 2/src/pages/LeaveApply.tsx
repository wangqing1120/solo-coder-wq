import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, AlertCircle, CheckCircle2 } from 'lucide-react';
import { leaveApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import type { LeaveType, LeaveBalance } from '../../shared/types';

export default function LeaveApply() {
  const { balance, setBalance } = useAuthStore();
  const [type, setType] = useState<LeaveType>('annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadBalance();
  }, []);

  const loadBalance = async () => {
    try {
      const bal = await leaveApi.getBalance();
      setBalance(bal);
    } catch (err) {
      console.error('加载余额失败:', err);
    }
  };

  const leaveTypes: { value: LeaveType; label: string; color: string }[] = [
    { value: 'annual', label: '年假', color: 'bg-blue-500' },
    { value: 'personal', label: '事假', color: 'bg-amber-500' },
    { value: 'sick', label: '病假', color: 'bg-emerald-500' },
  ];

  const getRemaining = (t: LeaveType): number => {
    if (!balance) return 0;
    const map: Record<LeaveType, { total: keyof LeaveBalance; used: keyof LeaveBalance }> = {
      annual: { total: 'annual', used: 'usedAnnual' },
      personal: { total: 'personal', used: 'usedPersonal' },
      sick: { total: 'sick', used: 'usedSick' },
    };
    return (balance[map[t].total] as number) - (balance[map[t].used] as number);
  };

  const calculateDays = (): number => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start > end) return 0;
    let count = 0;
    const current = new Date(start);
    while (current <= end) {
      const day = current.getDay();
      if (day !== 0 && day !== 6) count++;
      current.setDate(current.getDate() + 1);
    }
    return count;
  };

  const days = calculateDays();
  const remaining = getRemaining(type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!startDate || !endDate) {
      setError('请选择起止日期');
      return;
    }

    if (days <= 0) {
      setError('请假天数需大于0（不含周末）');
      return;
    }

    if (days > remaining) {
      setError(`假期余额不足，剩余 ${remaining} 天`);
      return;
    }

    if (!reason.trim()) {
      setError('请填写请假理由');
      return;
    }

    setLoading(true);
    try {
      await leaveApi.apply({ type, startDate, endDate, reason: reason.trim() });
      setSuccess(true);
      setTimeout(() => navigate('/leave/records'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || '提交失败');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">提交成功</h2>
          <p className="text-gray-500">您的请假申请已提交，等待审批中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">发起请假</h1>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label className="label-field">假期类型</label>
            <div className="grid grid-cols-3 gap-3">
              {leaveTypes.map((lt) => (
                <button
                  key={lt.value}
                  type="button"
                  onClick={() => setType(lt.value)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-all duration-200 ${
                    type === lt.value
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600'
                  }`}
                >
                  <div className={`w-2.5 h-2.5 rounded-full ${lt.color}`} />
                  <span className="font-medium text-sm">{lt.label}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2">
              剩余可用：<span className="font-semibold text-gray-700">{remaining} 天</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field">开始日期</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-field"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <label className="label-field">结束日期</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-field"
                min={startDate || new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          {days > 0 && (
            <div className="bg-primary-50 border border-primary-200 rounded-lg px-4 py-3 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-primary-600" />
              <span className="text-sm text-primary-800">
                请假天数：<span className="font-bold">{days}</span> 个工作日
              </span>
            </div>
          )}

          <div>
            <label className="label-field">请假理由</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="input-field min-h-[100px] resize-y"
              placeholder="请详细说明请假理由..."
              rows={4}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-outline">
              取消
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? '提交中...' : '提交申请'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
