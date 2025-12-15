import React, { useMemo } from 'react';
import { WorkRecord, AttendanceStatus } from '../types';
import { BarChart3, TrendingUp, Users } from 'lucide-react';

interface AnalyticsDashboardProps {
  allRecords: WorkRecord[];
  currentDate: Date;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ allRecords, currentDate }) => {
  
  // --- 1. Calculate Last 6 Months Earnings ---
  const earningsHistory = useMemo(() => {
    const history = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthPrefix = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthName = d.toLocaleString('default', { month: 'short' });
      
      const total = allRecords
        .filter(r => r.date.startsWith(monthPrefix) && r.status === AttendanceStatus.PRESENT)
        .reduce((sum, r) => sum + r.amountEarned, 0);
        
      history.push({ month: monthName, total, fullDate: monthPrefix });
    }
    return history;
  }, [allRecords, currentDate]);

  const maxEarning = Math.max(...earningsHistory.map(h => h.total), 1); // Avoid div by zero

  // --- 2. Calculate Current Month Contractor Stats ---
  const contractorStats = useMemo(() => {
    const monthPrefix = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    const monthRecords = allRecords.filter(r => r.date.startsWith(monthPrefix) && r.status === AttendanceStatus.PRESENT);
    
    const stats: Record<string, { earned: number; received: number; pending: number; count: number }> = {};
    
    monthRecords.forEach(r => {
      const name = r.contractorName.trim() || 'Unknown';
      if (!stats[name]) {
        stats[name] = { earned: 0, received: 0, pending: 0, count: 0 };
      }
      stats[name].earned += r.amountEarned;
      stats[name].received += r.amountReceived;
      stats[name].pending += (r.amountEarned - r.amountReceived);
      stats[name].count += 1;
    });

    return Object.entries(stats)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.earned - a.earned);
  }, [allRecords, currentDate]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-bold text-slate-800">Earnings Analysis</h2>
      </div>

      {/* --- Earnings Trend Chart --- */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-500 uppercase">6-Month Trend</h3>
        </div>
        
        <div className="h-40 flex items-end justify-between gap-2">
          {earningsHistory.map((item, idx) => {
            const heightPercent = (item.total / maxEarning) * 100;
            const isCurrent = idx === 5; // Last one is current month
            return (
              <div key={item.month} className="flex-1 flex flex-col items-center group">
                <div className="relative w-full flex items-end justify-center h-full">
                   {/* Tooltip on Hover */}
                   <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[10px] py-1 px-2 rounded whitespace-nowrap z-10">
                     ${item.total.toLocaleString()}
                   </div>
                   
                   {/* Bar */}
                   <div 
                     style={{ height: `${heightPercent}%` }} 
                     className={`w-full max-w-[24px] rounded-t-sm transition-all duration-500 ${
                       isCurrent ? 'bg-indigo-600' : 'bg-indigo-200'
                     } hover:bg-indigo-500`}
                   ></div>
                </div>
                <span className={`text-[10px] mt-2 font-medium ${isCurrent ? 'text-indigo-700' : 'text-slate-400'}`}>
                  {item.month}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- Contractor Breakdown --- */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-500 uppercase">This Month's Contractors</h3>
        </div>

        {contractorStats.length === 0 ? (
          <p className="text-sm text-slate-400 italic text-center py-4">No work records yet for this month.</p>
        ) : (
          <div className="space-y-4">
            {contractorStats.map((contractor) => {
              // Calculate percentages for the bar
              const rawPercent = contractor.earned > 0 ? (contractor.received / contractor.earned) * 100 : (contractor.received > 0 ? 100 : 0);
              const barWidth = Math.min(rawPercent, 100);
              const isOverPaid = contractor.received > contractor.earned;
              
              return (
                <div key={contractor.name} className="relative">
                  <div className="flex justify-between items-end mb-1">
                    <div>
                      <span className="text-sm font-bold text-slate-700 block">{contractor.name}</span>
                      <span className="text-xs text-slate-500">{contractor.count} days worked</span>
                    </div>
                    <div className="text-right">
                       <span className="block text-xs text-slate-400 font-medium">Earned</span>
                       <span className="text-sm font-bold text-slate-900">${contractor.earned.toLocaleString()}</span>
                       
                       {/* Display Pending or Received Excess */}
                       {contractor.pending > 0 && (
                         <span className="block text-[10px] font-bold text-orange-600 mt-0.5">
                           Due: ${contractor.pending.toLocaleString()}
                         </span>
                       )}
                       
                       {/* If received more than earned or fully paid, show received amount specifically if it differs or is significant */}
                       {contractor.received >= contractor.earned && contractor.received > 0 && (
                          <span className={`block text-[10px] font-bold mt-0.5 ${isOverPaid ? 'text-emerald-600' : 'text-green-600'}`}>
                             Received: ${contractor.received.toLocaleString()}
                          </span>
                       )}
                    </div>
                  </div>
                  
                  {/* Progress Bar Background */}
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                    {/* Received Portion */}
                    <div 
                      style={{ width: `${barWidth}%` }} 
                      className={`h-full ${isOverPaid ? 'bg-emerald-500' : 'bg-green-500'}`} 
                    />
                    {/* Pending Portion */}
                    {barWidth < 100 && (
                        <div 
                        style={{ width: `${100 - barWidth}%` }} 
                        className="h-full bg-orange-400" 
                        />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span> Received
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Received (Advance)
            <span className="w-2 h-2 rounded-full bg-orange-400"></span> Pending
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;