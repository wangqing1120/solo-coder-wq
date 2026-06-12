import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, MessageSquare, Clock, User } from 'lucide-react';
import { leaveApi } from '@/api';
import type { LeaveRecord } from '../../shared/types';

export default function Approval() {
  const [pendingList, setPendingList] = useState<LeaveRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentMap, setCommentMap] = useState<Record<number, string>>({});
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [tab, setTab] = useState<'pending' | 'history'>('pending');
  const [historyList, setHistoryList] = useState<LeaveRecord[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pending, history] = await Promise.all([
        leaveApi.getPendingApprovals(),
        leaveApi.getAllRecords(),
      ]);
      setPendingList(pending);
      setHistoryList(history.filter((r) => r.status !== 'pending'));
    } catch (err) {
      console.error('加载数据失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: number, action: 'approve' | 'reject') => {
    const comment = commentMap[id] || '';
    setProcessingId(id);
    try {
      if (action === 'approve') {
        await leaveApi.approve(id, comment);
      } else {
        await leaveApi.reject(id, comment);
      }
      setPendingList((prev) => prev.filter((r) => r.id !== id));
      setCommentMap((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || '操作失败');
    } finally {
      setProcessingId(null);
    }
  };

  const leaveTypeMap: Record<string, string> = { annual: '年假', personal: '事假', sick: '病假' };
  const statusMap: Record<string, { label: string; className: string }> = {
    pending: { label: '待审批', className: 'status-pending' },
    approved: { label: '已通过', className: 'status-approved' },
    rejected: { label: '已拒绝', className: 'status-rejected' },
  };

  const currentList = tab === 'pending' ? pendingList : historyList;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">审批管理</h1>

      <div className="flex gap-2">
        <button
          onClick={() => setTab('pending')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'pending' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          待审批 ({pendingList.length})
        </button>
        <button
          onClick={() => setTab('history')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'history' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          审批历史
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse h-32 bg-gray-100 rounded-xl" />
          ))}
        </div>
      ) : currentList.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">
          <Clock className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p>{tab === 'pending' ? '暂无待审批申请' : '暂无审批历史'}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {currentList.map((record) => (
            <div key={record.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {record.applicantName || '未知'}
                      <span className="text-gray-400 text-sm ml-2">{record.applicantDepartment}</span>
                    </p>
                    <p className="text-xs text-gray-400">申请于 {record.createdAt}</p>
                  </div>
                </div>
                <span className={statusMap[record.status].className}>
                  {statusMap[record.status].label}
                </span>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-3">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">假期类型</p>
                    <p className="font-medium text-gray-900">{leaveTypeMap[record.type]}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">请假日期</p>
                    <p className="font-medium text-gray-900">{record.startDate} ~ {record.endDate}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">请假天数</p>
                    <p className="font-medium text-gray-900">{record.days} 工作日</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-gray-400 text-sm">请假理由</p>
                  <p className="text-gray-700 text-sm mt-1">{record.reason}</p>
                </div>
              </div>

              {record.status !== 'pending' && record.approverName && (
                <div className="text-xs text-gray-400 mb-3">
                  审批人：{record.approverName}
                  {record.approvalComment && ` · 意见：${record.approvalComment}`}
                </div>
              )}

              {record.status === 'pending' && (
                <div className="border-t border-gray-100 pt-3">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare className="w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="审批意见（选填）"
                      value={commentMap[record.id] || ''}
                      onChange={(e) =>
                        setCommentMap((prev) => ({ ...prev, [record.id]: e.target.value }))
                      }
                      className="input-field flex-1"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAction(record.id, 'approve')}
                      disabled={processingId === record.id}
                      className="btn-success flex items-center gap-1.5 text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      通过
                    </button>
                    <button
                      onClick={() => handleAction(record.id, 'reject')}
                      disabled={processingId === record.id}
                      className="btn-danger flex items-center gap-1.5 text-sm"
                    >
                      <XCircle className="w-4 h-4" />
                      拒绝
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
