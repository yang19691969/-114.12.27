
export type Subject = '國文' | '英文' | '數學' | '社會' | '自然' | '健體' | '藝文' | '綜合' | '科技' | '其他';

export type EngagementLevel = 'High' | 'Medium' | 'Low';

export interface LogEntry {
  id: string;
  timestamp: Date;
  type: 'ModeChange' | 'Action' | 'Engagement' | 'Note';
  label: string;
  value?: string | number;
}

export interface TeachingMode {
  id: string;
  name: string;
  duration: number; // in seconds
}

export interface TeachingAction {
  id: string;
  name: string;
  count: number;
}

export interface SessionData {
  isActive: boolean;
  subject: Subject;
  startTime: Date | null;
  endTime: Date | null;
  modes: TeachingMode[];
  actions: TeachingAction[];
  logs: LogEntry[];
  currentModeId: string | null;
  engagement: EngagementLevel;
  notes: string;
}
