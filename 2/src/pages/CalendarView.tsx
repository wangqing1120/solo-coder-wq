import { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, Users } from 'lucide-react';
import { leaveApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import type { CalendarLeave } from '../../shared/types';

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

const leaveColors: Record<string, string> = {
  annual: 'bg-blue-200 border-blue-400 text-blue-800',
  personal: 'bg-amber-200 border-amber-400 text-amber-800',
  sick: 'bg-emerald-200 border-emerald-400 text-emerald-800',
};

const leaveTypeLabel: Record<string, string> = {
  annual: '年假',
  personal: '事假',
  sick: '病假',
};

export default function CalendarView() {
  const { user } = useAuthStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [leaves, setLeaves] = useState<CalendarLeave[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredLeave, setHoveredLeave] = useState<CalendarLeave | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    loadCalendarData();
  }, [year, month]);

  const loadCalendarData = async () => {
    setLoading(true);
    try {
      const firstDay = `${year}-${String(month + 1).padStart(2, '0')}-01`;
      const lastDay = new Date(year, month + 1, 0);
      const lastDayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay.getDate()).padStart(2, '0')}`;
      const data = await leaveApi.getCalendar(firstDay, lastDayStr);
      setLeaves(data);
    } catch (err) {
      console.error('加载日历数据失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const totalDays = lastDayOfMonth.getDate();

    const days: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i++) {
      days.push(null);
    }
    for (let i = 1; i <= totalDays; i++) {
      days.push(new Date(year, month, i));
    }
    const remaining = 7 - (days.length % 7);
    if (remaining < 7) {
      for (let i = 0; i < remaining; i++) {
        days.push(null);
      }
    }
    return days;
  }, [year, month]);

  const getLeavesForDate = (date: Date): CalendarLeave[] => {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return leaves.filter((l) => dateStr >= l.startDate && dateStr <= l.endDate);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isWeekend = (date: Date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToday = () => setCurrentDate(new Date());

  const uniqueUsers = useMemo(() => {
    const userMap = new Map<number, CalendarLeave>();
    leaves.forEach((l) => {
      if (!userMap.has(l.userId)) {
        userMap.set(l.userId, l);
      }
    });
    return Array.from(userMap.values());
  }, [leaves]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">日历视图</h1>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Users className="w-4 h-4" />
          {user?.role === 'employee' ? '个人请假' : user?.role === 'manager' ? '部门请假' : '全公司请假'}
        </div>
      </div>

      {uniqueUsers.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-gray-500 py-1">图例：</span>
          {Object.entries(leaveTypeLabel).map(([key, label]) => (
            <span key={key} className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium ${leaveColors[key]}`}>
              {label}
            </span>
          ))}
        </div>
      )}

      <div className="card p-0 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <button onClick={prevMonth} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-gray-900">
              {year}年{month + 1}月
            </h2>
            <button onClick={goToday} className="text-xs text-primary-600 hover:text-primary-700 font-medium px-2 py-1 rounded hover:bg-primary-50">
              今天
            </button>
          </div>
          <button onClick={nextMonth} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="grid grid-cols-7 border-b border-gray-100">
          {WEEKDAYS.map((day, i) => (
            <div
              key={i}
              className={`py-2.5 text-center text-xs font-medium ${
                i >= 5 ? 'text-red-400' : 'text-gray-500'
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {calendarDays.map((date, index) => {
            if (!date) {
              return <div key={index} className="min-h-[100px] bg-gray-50/50 border-b border-r border-gray-100" />;
            }

            const dayLeaves = getLeavesForDate(date);
            const weekend = isWeekend(date);
            const today = isToday(date);

            return (
              <div
                key={index}
                className={`min-h-[100px] border-b border-r border-gray-100 p-1.5 ${
                  weekend ? 'bg-red-50/30' : ''
                } ${today ? 'bg-primary-50/50' : ''}`}
              >
                <div className={`text-xs font-medium mb-1 px-1 ${
                  today
                    ? 'text-primary-600 font-bold'
                    : weekend
                    ? 'text-red-400'
                    : 'text-gray-600'
                }`}>
                  {date.getDate()}
                </div>
                <div className="space-y-0.5">
                  {dayLeaves.slice(0, 3).map((leave) => (
                    <div
                      key={leave.id}
                      className={`text-[10px] px-1 py-0.5 rounded truncate cursor-pointer border ${leaveColors[leave.type]}`}
                      onMouseEnter={() => setHoveredLeave(leave)}
                      onMouseLeave={() => setHoveredLeave(null)}
                    >
                      {leave.userName}
                    </div>
                  ))}
                  {dayLeaves.length > 3 && (
                    <div className="text-[10px] text-gray-400 px-1">
                      +{dayLeaves.length - 3}更多
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {hoveredLeave && (
        <div className="fixed bottom-4 right-4 bg-white rounded-xl shadow-lg border border-gray-200 p-4 z-50 max-w-xs animate-in fade-in">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-2.5 h-2.5 rounded-full ${leaveColors[hoveredLeave.type].split(' ')[0]}`} />
            <span className="font-medium text-sm">{hoveredLeave.userName}</span>
            <span className="text-xs text-gray-400">{hoveredLeave.department}</span>
          </div>
          <p className="text-xs text-gray-600">
            {leaveTypeLabel[hoveredLeave.type]} · {hoveredLeave.startDate} ~ {hoveredLeave.endDate} · {hoveredLeave.days}天
          </p>
        </div>
      )}

      {uniqueUsers.length > 0 && (
        <div className="card">
          <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-gray-400" />
            本月请假人员
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {uniqueUsers.map((leave) => (
              <div key={leave.userId} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700">
                  {leave.userName.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{leave.userName}</p>
                  <p className="text-xs text-gray-400">{leave.department}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
