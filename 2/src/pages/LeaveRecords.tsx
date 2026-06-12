import { useState, useEffect } from 'react';
import { FileText, Filter } from 'lucide-react';
import { leaveApi } from '@/api';
import type { LeaveRecord, LeaveStatus, LeaveType } from '../../shared/types';

export default function LeaveRecords() {
  const [records, setRecords] = useState<LeaveRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<LeaveStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<LeaveType | ''>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const data = await leaveApi.getRecords();
      setRecords(data);
    } catch (err) {
      console.error('加载记录失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const leaveTypeMap: Record<string, string> = { annual: '年假', personal: '事假', sick: '病假' };
  const statusMap: Record<string, { label: string; className: string }> = {
    pending: { label: '待审批', className: 'status-pending' },
    approved: { label: '已通过', className: 'status-approved' },
    rejected: { label: '已拒绝', className: 'status-rejected' },
  };

  const filtered = records.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (typeFilter && r.type !== typeFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">请假记录</h1>

      <div className="card">
        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as LeaveStatus | '')}
            className="input-field w-auto"
          >
            <option value="">全部状态</option>
            <option value="pending">待审批</option>
            <option value="approved">已通过</option>
            <option value="rejected">已拒绝</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as LeaveType | '')}
            className="input-field w-auto"
          >
            <option value="">全部类型</option>
            <option value="annual">年假</option>
            <option value="personal">事假</option>
            <option value="sick">病假</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse h-16 bg-gray-100 rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p>暂无请假记录</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100/80 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">
                      {leaveTypeMap[record.type]}
                    </span>
                    <span className={statusMap[record.status].className}>
                      {statusMap[record.status].label}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {record.startDate} ~ {record.endDate} · {record.days}天
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">{record.reason}</p>
                </div>
                <div className="text-right shrink-0 ml-4">
                  {record.approverName && (
                    <p className="text-xs text-gray-400">
                      审批人：{record.approverName}
                    </p>
                  )}
                  {record.approvalComment && (
                    <p className="text-xs text-gray-400 mt-0.5 max-w-[200px] truncate">
                      意见：{record.approvalComment}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
