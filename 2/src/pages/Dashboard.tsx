import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Clock, CheckCircle2, XCircle, FileText } from 'lucide-react';
import { leaveApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import type { LeaveBalance, LeaveRecord } from '../../shared/types';

export default function Dashboard() {
  const { user, balance, setBalance } = useAuthStore();
  const [records, setRecords] = useState<LeaveRecord[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [bal, recs] = await Promise.all([
        leaveApi.getBalance(),
        leaveApi.getRecords(),
      ]);
      setBalance(bal);
      setRecords(recs);

      if (user?.role === 'manager' || user?.role === 'hr') {
        const pending = await leaveApi.getPendingApprovals();
        setPendingCount(pending.length);
      }
    } catch (err) {
      console.error('加载数据失败:', err);
    }
  };

  const leaveTypeMap: Record<string, string> = { annual: '年假', personal: '事假', sick: '病假' };
  const statusMap: Record<string, { label: string; className: string }> = {
    pending: { label: '待审批', className: 'status-pending' },
    approved: { label: '已通过', className: 'status-approved' },
    rejected: { label: '已拒绝', className: 'status-rejected' },
  };

  const balanceCards = balance
    ? [
        {
          label: '年假',
          total: balance.annual,
          used: balance.usedAnnual,
          remaining: balance.annual - balance.usedAnnual,
          color: 'bg-blue-500',
          lightColor: 'bg-blue-50',
          textColor: 'text-blue-700',
        },
        {
          label: '事假',
          total: balance.personal,
          used: balance.usedPersonal,
          remaining: balance.personal - balance.usedPersonal,
          color: 'bg-amber-500',
          lightColor: 'bg-amber-50',
          textColor: 'text-amber-700',
        },
        {
          label: '病假',
          total: balance.sick,
          used: balance.usedSick,
          remaining: balance.sick - balance.usedSick,
          color: 'bg-emerald-500',
          lightColor: 'bg-emerald-50',
          textColor: 'text-emerald-700',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">欢迎回来，{user?.name}</h1>
          <p className="text-gray-500 mt-1">今天是 {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</p>
        </div>
        <button onClick={() => navigate('/leave/apply')} className="btn-primary flex items-center gap-2">
          <FileText className="w-4 h-4" />
          发起请假
        </button>
      </div>

      {pendingCount > 0 && (
        <div
          className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-amber-100 transition-colors"
          onClick={() => navigate('/approval')}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="font-medium text-amber-900">您有 {pendingCount} 条待审批请假申请</p>
              <p className="text-sm text-amber-700">点击查看详情</p>
            </div>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">假期余额</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {balanceCards.map((card) => (
            <div key={card.label} className="card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">{card.label}</span>
                <div className={`w-3 h-3 rounded-full ${card.color}`} />
              </div>
              <div className="flex items-end gap-2 mb-3">
                <span className={`text-3xl font-bold ${card.textColor}`}>{card.remaining}</span>
                <span className="text-sm text-gray-400 mb-1">/ {card.total} 天</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className={`${card.color} h-2 rounded-full transition-all duration-500`}
                  style={{ width: `${card.total > 0 ? (card.used / card.total) * 100 : 0}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2">已使用 {card.used} 天</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">最近请假记录</h2>
          <button
            onClick={() => navigate('/leave/records')}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            查看全部
          </button>
        </div>
        <div className="card p-0 overflow-hidden">
          {records.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <CalendarDays className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p>暂无请假记录</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">类型</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">日期</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">天数</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">状态</th>
                </tr>
              </thead>
              <tbody>
                {records.slice(0, 5).map((record) => (
                  <tr key={record.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="px-4 py-3">{leaveTypeMap[record.type]}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {record.startDate} ~ {record.endDate}
                    </td>
                    <td className="px-4 py-3">{record.days} 天</td>
                    <td className="px-4 py-3">
                      <span className={statusMap[record.status].className}>
                        {statusMap[record.status].label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
