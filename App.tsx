import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, PieChart } from 'lucide-react';
import { 
  getRecords, 
  saveRecord, 
  deleteRecord, 
} from './services/storageService';
import { WorkRecord, AttendanceStatus, MonthlyStats } from './types';
import DayModal from './components/DayModal';
import StatsCard from './components/StatsCard';
import Assistant from './components/Assistant';
import AnalyticsDashboard from './components/AnalyticsDashboard';

const App: React.FC = () => {
  const [records, setRecords] = useState<WorkRecord[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  
  // Load data on mount
  useEffect(() => {
    setRecords(getRecords());
  }, []);

  // --- Calendar Logic ---
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // --- Stats Calculation ---
  const currentMonthStats = useMemo<MonthlyStats>(() => {
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    const monthRecords = records.filter(r => r.date.startsWith(monthPrefix));
    
    const stats: MonthlyStats = {
      totalDaysWorked: 0,
      totalEarned: 0,
      totalReceived: 0,
      totalPending: 0,
      uniqueContractors: []
    };

    const contractors = new Set<string>();

    monthRecords.forEach(r => {
      if (r.status === AttendanceStatus.PRESENT) {
        stats.totalDaysWorked++;
        stats.totalEarned += r.amountEarned;
        stats.totalReceived += r.amountReceived;
        if (r.contractorName) contractors.add(r.contractorName);
      }
    });

    stats.totalPending = stats.totalEarned - stats.totalReceived;
    stats.uniqueContractors = Array.from(contractors);
    
    return stats;
  }, [records, year, month]);

  const monthRecordsForAi = useMemo(() => {
     const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
     return records.filter(r => r.date.startsWith(monthPrefix));
  }, [records, year, month]);


  // --- Handlers ---
  const changeMonth = (delta: number) => {
    setCurrentDate(new Date(year, month + delta, 1));
  };

  const handleDayClick = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
  };

  const handleSaveRecord = (record: WorkRecord) => {
    const updated = saveRecord(record);
    setRecords(updated);
  };

  const handleDeleteRecord = (date: string) => {
    const updated = deleteRecord(date);
    setRecords(updated);
  };

  // --- Render Helpers ---
  const getRecordForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return records.find(r => r.date === dateStr);
  };

  const renderCalendarDays = () => {
    const days = [];
    
    // Empty slots for previous month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="h-14 sm:h-24 bg-transparent" />);
    }

    // Days of current month
    for (let day = 1; day <= daysInMonth; day++) {
      const record = getRecordForDay(day);
      let statusColor = 'bg-white border-slate-200';
      
      if (record) {
        if (record.status === AttendanceStatus.PRESENT) {
          // Check for pending payment
          if (record.amountEarned > record.amountReceived) {
             statusColor = 'bg-amber-100 border-amber-300'; // Worked but unpaid
          } else {
             statusColor = 'bg-green-100 border-green-300'; // Worked and paid
          }
        } else if (record.status === AttendanceStatus.NO_WORK) {
          statusColor = 'bg-red-50 border-red-200 opacity-70';
        } else if (record.status === AttendanceStatus.REST) {
          statusColor = 'bg-blue-50 border-blue-200 opacity-70';
        }
      }

      // Is today?
      const today = new Date();
      const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;

      days.push(
        <button
          key={day}
          onClick={() => handleDayClick(day)}
          className={`relative h-20 sm:h-24 p-1 rounded-lg border-2 flex flex-col items-start justify-start transition-all active:scale-95 ${statusColor} ${isToday ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
        >
          <span className={`text-sm font-bold ml-1 ${isToday ? 'text-blue-600' : 'text-slate-600'}`}>
            {day}
          </span>
          
          {record && record.status === AttendanceStatus.PRESENT && (
            <div className="w-full mt-1 px-1">
               <div className="flex flex-col gap-0.5">
                 <span className="text-[10px] font-semibold text-slate-700 truncate w-full text-left">
                   {record.contractorName || 'Work'}
                 </span>
                 <span className="text-[10px] font-mono text-slate-500 text-left">
                   +{record.amountEarned}
                 </span>
                 {record.amountEarned > record.amountReceived && (
                    <span className="text-[9px] font-bold text-red-500 bg-red-100 px-1 rounded self-start">
                      Due: {record.amountEarned - record.amountReceived}
                    </span>
                 )}
               </div>
            </div>
          )}

          {record && record.status === AttendanceStatus.NO_WORK && (
             <div className="w-full h-full flex items-center justify-center -mt-4">
                <span className="text-2xl opacity-50">🚫</span>
             </div>
          )}
        </button>
      );
    }
    return days;
  };

  return (
    <div className="min-h-screen bg-slate-50 max-w-2xl mx-auto shadow-2xl border-x border-slate-100 pb-20">
      
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 sticky top-0 z-20 shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-blue-400" />
            LaborTrack
          </h1>
          <button 
            className="text-xs bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700"
            onClick={() => {
                const today = new Date();
                setCurrentDate(today);
            }}
          >
            Go to Today
          </button>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between bg-slate-800 rounded-xl p-1">
          <button 
            onClick={() => changeMonth(-1)}
            className="p-2 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <span className="font-semibold text-lg">{monthName}</span>
          <button 
            onClick={() => changeMonth(1)}
            className="p-2 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4">
        
        {/* Stats Summary & Actions */}
        <StatsCard stats={currentMonthStats} monthName={monthName} />
        
        <div className="flex justify-end mb-4">
           <button 
             onClick={() => setShowAnalytics(!showAnalytics)}
             className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
               showAnalytics 
               ? 'bg-indigo-600 text-white shadow-lg ring-2 ring-indigo-200' 
               : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
             }`}
           >
             <PieChart className="w-4 h-4" />
             {showAnalytics ? 'Hide Charts' : 'View Charts'}
           </button>
        </div>

        {/* Analytics Section */}
        {showAnalytics && (
          <AnalyticsDashboard allRecords={records} currentDate={currentDate} />
        )}

        {/* AI Assistant */}
        {!showAnalytics && (
           <Assistant monthName={monthName} records={monthRecordsForAi} />
        )}

        {/* Calendar Grid */}
        <div className="mb-2">
            <div className="grid grid-cols-7 gap-1 mb-2">
                {['S','M','T','W','T','F','S'].map((d, i) => (
                    <div key={i} className="text-center text-xs font-bold text-slate-400 py-1">
                        {d}
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {renderCalendarDays()}
            </div>
        </div>
      </main>

      {/* Add/Edit Modal */}
      <DayModal
        isOpen={!!selectedDate}
        date={selectedDate || ''}
        existingRecord={selectedDate ? records.find(r => r.date === selectedDate) || null : null}
        onClose={() => setSelectedDate(null)}
        onSave={handleSaveRecord}
        onDelete={handleDeleteRecord}
      />
    </div>
  );
};

export default App;
