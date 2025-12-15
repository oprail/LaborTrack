import React, { useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import { WorkRecord } from '../types';
import { generateMonthlyReport } from '../services/geminiService';

interface AssistantProps {
  monthName: string;
  records: WorkRecord[];
}

const Assistant: React.FC<AssistantProps> = ({ monthName, records }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateInsight = async () => {
    setLoading(true);
    const result = await generateMonthlyReport(monthName, records);
    setInsight(result);
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-5 text-white shadow-lg mb-6">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-300" />
          <h3 className="font-bold text-lg">Smart Assistant</h3>
        </div>
      </div>

      {!insight && !loading && (
        <div className="space-y-3">
            <p className="text-indigo-100 text-sm">
                I can analyze your work month to see how much is pending and who owes you money.
            </p>
            <button
                onClick={handleGenerateInsight}
                className="w-full bg-white text-indigo-600 font-semibold py-2.5 rounded-lg hover:bg-indigo-50 transition-colors shadow-sm"
            >
                Analyze My Month
            </button>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-4 space-y-2">
          <RefreshCw className="w-6 h-6 animate-spin text-white/80" />
          <span className="text-sm font-medium text-white/80">Thinking...</span>
        </div>
      )}

      {insight && (
        <div className="animate-in fade-in duration-300">
          <p className="text-white/95 leading-relaxed text-sm md:text-base font-medium">
            "{insight}"
          </p>
          <button 
            onClick={() => setInsight(null)}
            className="mt-3 text-xs text-indigo-200 hover:text-white underline"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
};

export default Assistant;
