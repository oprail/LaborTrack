import React from 'react';
import { MonthlyStats } from '../types';
import { Wallet, AlertCircle, CheckCircle2 } from 'lucide-react';

interface StatsCardProps {
  stats: MonthlyStats;
  monthName: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ stats, monthName }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-4">
      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
        {monthName} Overview
      </h3>
      
      <div className="grid grid-cols-2 gap-4">
        {/* Total Earned */}
        <div className="bg-green-50 rounded-xl p-3 border border-green-100">
          <div className="flex items-center gap-2 mb-1">
            <Wallet className="w-4 h-4 text-green-600" />
            <span className="text-xs font-medium text-green-700">Total Earned</span>
          </div>
          <p className="text-xl font-bold text-slate-800">
            ${stats.totalEarned.toLocaleString()}
          </p>
        </div>

        {/* Pending / Due */}
        <div className={`rounded-xl p-3 border ${stats.totalPending > 0 ? 'bg-orange-50 border-orange-100' : 'bg-slate-50 border-slate-100'}`}>
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className={`w-4 h-4 ${stats.totalPending > 0 ? 'text-orange-600' : 'text-slate-400'}`} />
            <span className={`text-xs font-medium ${stats.totalPending > 0 ? 'text-orange-700' : 'text-slate-500'}`}>
              Pending Payment
            </span>
          </div>
          <p className={`text-xl font-bold ${stats.totalPending > 0 ? 'text-orange-700' : 'text-slate-400'}`}>
            ${stats.totalPending.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="mt-4 flex justify-between items-center text-sm border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-blue-500" />
          <span className="text-slate-600">Days Worked: <span className="font-bold text-slate-900">{stats.totalDaysWorked}</span></span>
        </div>
        <div className="text-slate-500">
           Received: <span className="font-semibold text-slate-900">${stats.totalReceived}</span>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
