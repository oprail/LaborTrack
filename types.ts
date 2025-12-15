export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  NO_WORK = 'NO_WORK', // Could not find work
  REST = 'REST', // Day off / Sick
  UNMARKED = 'UNMARKED'
}

export interface WorkRecord {
  id: string;
  date: string; // ISO YYYY-MM-DD
  status: AttendanceStatus;
  contractorName: string;
  amountEarned: number;
  amountReceived: number;
  notes: string;
}

export interface MonthlyStats {
  totalDaysWorked: number;
  totalEarned: number;
  totalReceived: number;
  totalPending: number;
  uniqueContractors: string[];
}
