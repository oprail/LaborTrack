import React, { useState, useEffect } from 'react';
import { WorkRecord, AttendanceStatus } from '../types';
import { X, Save, Trash2 } from 'lucide-react';

interface DayModalProps {
  isOpen: boolean;
  date: string; // YYYY-MM-DD
  existingRecord: WorkRecord | null;
  onClose: () => void;
  onSave: (record: WorkRecord) => void;
  onDelete: (date: string) => void;
}

const DayModal: React.FC<DayModalProps> = ({ 
  isOpen, 
  date, 
  existingRecord, 
  onClose, 
  onSave, 
  onDelete 
}) => {
  const [status, setStatus] = useState<AttendanceStatus>(AttendanceStatus.PRESENT);
  const [contractor, setContractor] = useState('');
  const [earned, setEarned] = useState('');
  const [received, setReceived] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (existingRecord) {
        setStatus(existingRecord.status);
        setContractor(existingRecord.contractorName);
        setEarned(existingRecord.amountEarned.toString());
        setReceived(existingRecord.amountReceived.toString());
        setNotes(existingRecord.notes);
      } else {
        // Defaults
        setStatus(AttendanceStatus.PRESENT);
        setContractor('');
        setEarned('');
        setReceived('');
        setNotes('');
      }
    }
  }, [isOpen, existingRecord, date]);

  if (!isOpen) return null;

  const handleSave = () => {
    const record: WorkRecord = {
      id: existingRecord?.id || Date.now().toString(),
      date,
      status,
      contractorName: contractor,
      amountEarned: parseFloat(earned) || 0,
      amountReceived: parseFloat(received) || 0,
      notes
    };
    onSave(record);
    onClose();
  };

  const formattedDate = new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in slide-in-from-bottom duration-300">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold">{formattedDate}</h2>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 max-h-[80vh] overflow-y-auto">
          
          {/* Status Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">Did you work today?</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setStatus(AttendanceStatus.PRESENT)}
                className={`p-3 rounded-xl border-2 font-medium transition-all ${
                  status === AttendanceStatus.PRESENT 
                    ? 'border-green-600 bg-green-50 text-green-700' 
                    : 'border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                ✅ Worked
              </button>
              <button
                onClick={() => setStatus(AttendanceStatus.NO_WORK)}
                className={`p-3 rounded-xl border-2 font-medium transition-all ${
                  status === AttendanceStatus.NO_WORK 
                    ? 'border-red-500 bg-red-50 text-red-700' 
                    : 'border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                🚫 No Work
              </button>
              <button
                onClick={() => setStatus(AttendanceStatus.REST)}
                className={`p-3 rounded-xl border-2 font-medium transition-all ${
                  status === AttendanceStatus.REST 
                    ? 'border-blue-400 bg-blue-50 text-blue-700' 
                    : 'border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                🏠 Rest
              </button>
            </div>
          </div>

          {/* Details Form - Only show if Worked */}
          {status === AttendanceStatus.PRESENT && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Contractor Name</label>
                <input
                  type="text"
                  value={contractor}
                  onChange={(e) => setContractor(e.target.value)}
                  placeholder="e.g. Mr. Smith"
                  className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Earned ($)</label>
                  <input
                    type="number"
                    value={earned}
                    onChange={(e) => setEarned(e.target.value)}
                    placeholder="0"
                    className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Received ($)</label>
                  <input
                    type="number"
                    value={received}
                    onChange={(e) => setReceived(e.target.value)}
                    placeholder="0"
                    className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
              
              {/* Quick helper for received */}
              <div className="flex justify-end">
                 <button 
                  type="button"
                  onClick={() => setReceived(earned)}
                  className="text-xs text-blue-600 font-medium hover:underline"
                 >
                   Received full amount?
                 </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes (Optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Site location, hours, etc."
                  rows={2}
                  className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none"
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-8 flex gap-3">
            {existingRecord && (
              <button
                onClick={() => {
                    onDelete(date);
                    onClose();
                }}
                className="flex-none p-4 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                aria-label="Delete Record"
              >
                <Trash2 className="w-6 h-6" />
              </button>
            )}
            <button
              onClick={handleSave}
              className="flex-1 bg-slate-900 text-white font-semibold py-4 rounded-xl shadow-lg hover:bg-slate-800 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <Save className="w-5 h-5" />
              Save Record
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DayModal;
