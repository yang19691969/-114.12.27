
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Subject, 
  EngagementLevel, 
  LogEntry, 
  TeachingMode, 
  TeachingAction, 
  SessionData 
} from './types';
import { 
  SUBJECTS, 
  INITIAL_MODES, 
  INITIAL_ACTIONS, 
  StartIcon, 
  StopIcon, 
  LogoIcon 
} from './constants';

const App: React.FC = () => {
  // --- State ---
  const [session, setSession] = useState<SessionData>({
    isActive: false,
    subject: '國文',
    startTime: null,
    endTime: null,
    modes: INITIAL_MODES,
    actions: INITIAL_ACTIONS,
    logs: [],
    currentModeId: null,
    engagement: 'Medium',
    notes: '',
  });

  const [sysTime, setSysTime] = useState(new Date());
  const [lastActionTime, setLastActionTime] = useState(Date.now());
  const [showSummary, setShowSummary] = useState(false);
  const [isEngagementAlert, setIsEngagementAlert] = useState(false);

  // --- Refs ---
  const timerRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // --- Helpers ---
  const formatSeconds = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs > 0 ? hrs.toString().padStart(2, '0') + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const addLog = useCallback((type: LogEntry['type'], label: string, value?: string | number) => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      type,
      label,
      value,
    };
    setSession(prev => ({
      ...prev,
      logs: [newLog, ...prev.logs].slice(0, 100),
    }));
    setLastActionTime(Date.now());
    setIsEngagementAlert(false);
  }, []);

  // --- Effects ---
  useEffect(() => {
    const interval = setInterval(() => setSysTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (session.isActive) {
      timerRef.current = window.setInterval(() => {
        setSession(prev => {
          if (!prev.currentModeId) return prev;
          return {
            ...prev,
            modes: prev.modes.map(m => 
              m.id === prev.currentModeId ? { ...m, duration: m.duration + 1 } : m
            ),
          };
        });

        // Check for engagement alert (5 minutes = 300,000ms)
        if (Date.now() - lastActionTime > 300000) {
          setIsEngagementAlert(true);
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [session.isActive, lastActionTime]);

  // --- Handlers ---
  const handleToggleSession = () => {
    if (!session.isActive) {
      setSession(prev => ({
        ...prev,
        isActive: true,
        startTime: new Date(),
        currentModeId: prev.modes[0].id,
        logs: [],
        modes: INITIAL_MODES,
        actions: INITIAL_ACTIONS,
        notes: '',
      }));
      addLog('Action', '觀課開始', session.subject);
    } else {
      setSession(prev => ({ ...prev, isActive: false, endTime: new Date(), currentModeId: null }));
      addLog('Action', '觀課結束');
      setShowSummary(true);
    }
  };

  const handleModeChange = (id: string) => {
    if (!session.isActive) return;
    const mode = session.modes.find(m => m.id === id);
    if (!mode) return;
    setSession(prev => ({ ...prev, currentModeId: id }));
    addLog('ModeChange', '切換模式', mode.name);
  };

  const handleActionClick = (id: string) => {
    if (!session.isActive) return;
    const action = session.actions.find(a => a.id === id);
    if (!action) return;
    setSession(prev => ({
      ...prev,
      actions: prev.actions.map(a => a.id === id ? { ...a, count: a.count + 1 } : a)
    }));
    addLog('Action', action.name);
  };

  const handleEngagementChange = (level: EngagementLevel) => {
    setSession(prev => ({ ...prev, engagement: level }));
    addLog('Engagement', '學生專注度', level === 'High' ? '高' : level === 'Medium' ? '中' : '低');
  };

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    const input = (e.target as any).elements.noteInput;
    if (input.value.trim()) {
      addLog('Note', '質性紀錄', input.value);
      input.value = '';
    }
  };

  const generateReport = () => {
    const bom = "\uFEFF";
    let text = `${bom}=== Chronos 觀課報告 ===\n`;
    text += `科目: ${session.subject}\n`;
    text += `開始時間: ${session.startTime?.toLocaleString()}\n`;
    text += `結束時間: ${session.endTime?.toLocaleString()}\n\n`;
    text += `--- 教學模式統計 ---\n`;
    session.modes.forEach(m => {
      text += `${m.name}: ${formatSeconds(m.duration)}\n`;
    });
    text += `\n--- 行為次數統計 ---\n`;
    session.actions.forEach(a => {
      text += `${a.name}: ${a.count} 次\n`;
    });
    text += `\n--- 詳細日誌 ---\n`;
    [...session.logs].reverse().forEach(log => {
      text += `[${log.timestamp.toLocaleTimeString()}] ${log.label}${log.value ? ': ' + log.value : ''}\n`;
    });
    return text;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generateReport());
    alert('紀錄已複製到剪貼簿');
  };

  const downloadTxt = () => {
    const element = document.createElement("a");
    const file = new Blob([generateReport()], {type: 'text/plain;charset=utf-8'});
    element.href = URL.createObjectURL(file);
    element.download = `觀課紀錄_${session.subject}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(element);
    element.click();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-amber-500/30">
      
      {/* Header */}
      <header className="glass-effect sticky top-0 z-50 p-4 flex items-center justify-between shadow-2xl">
        <div className="flex items-center gap-3">
          <LogoIcon />
          <h1 className="text-xl font-bold tracking-tight text-amber-500 hidden sm:block">CHRONOS</h1>
          <select 
            disabled={session.isActive}
            value={session.subject}
            onChange={(e) => setSession(prev => ({ ...prev, subject: e.target.value as Subject }))}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          >
            {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="text-2xl font-mono text-slate-400 tabular-nums">
          {sysTime.toLocaleTimeString('zh-TW', { hour12: false })}
        </div>

        <button 
          onClick={handleToggleSession}
          className="transition-transform active:scale-95 group relative"
        >
          {session.isActive ? <StopIcon /> : <StartIcon />}
          <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-widest text-slate-500 group-hover:text-amber-500 transition-colors">
            {session.isActive ? 'STOP' : 'START'}
          </span>
        </button>
      </header>

      {/* Main Dashboard */}
      <main className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        
        {/* Left - Teaching States */}
        <section className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-6 bg-amber-500 rounded-full"></div>
            <h2 className="text-lg font-semibold">教學模式 (States)</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {session.modes.map(mode => (
              <button
                key={mode.id}
                onClick={() => handleModeChange(mode.id)}
                className={`p-5 rounded-2xl border transition-all text-left flex justify-between items-center group relative overflow-hidden ${
                  session.currentModeId === mode.id 
                    ? 'active-mode-card border-amber-500/50 shadow-lg shadow-amber-900/20' 
                    : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                }`}
              >
                {/* Klimt Geometric Decor */}
                <div className="absolute top-0 right-0 w-12 h-12 opacity-5 pointer-events-none">
                   <svg viewBox="0 0 100 100"><rect x="10" y="10" width="20" height="20" fill="gold"/><rect x="40" y="40" width="20" height="20" fill="gold"/><rect x="70" y="70" width="20" height="20" fill="gold"/></svg>
                </div>

                <div className="flex flex-col">
                  <span className={`text-sm ${session.currentModeId === mode.id ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>
                    {mode.name}
                  </span>
                  <span className="text-3xl font-mono mt-1 tabular-nums">
                    {formatSeconds(mode.duration)}
                  </span>
                </div>
                {session.currentModeId === mode.id && (
                  <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Center/Right - Teaching Actions */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-6 bg-red-700 rounded-full"></div>
            <h2 className="text-lg font-semibold">教學行為 (Actions)</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {session.actions.map(action => (
              <button
                key={action.id}
                onClick={() => handleActionClick(action.id)}
                className="bg-slate-900 border border-slate-800 p-4 rounded-xl hover:border-red-700/50 hover:bg-red-950/10 transition-all flex flex-col items-center justify-center gap-2 group active:scale-95"
              >
                <span className="text-slate-300 text-sm group-hover:text-red-400 transition-colors">{action.name}</span>
                <span className="text-4xl font-bold text-slate-100 group-hover:text-red-500 tabular-nums">{action.count}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Right - Log Stream */}
        <section className="lg:col-span-3 flex flex-col gap-4 min-h-[300px]">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-6 bg-slate-500 rounded-full"></div>
            <h2 className="text-lg font-semibold">紀錄流 (Log Stream)</h2>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl flex-1 overflow-y-auto no-scrollbar p-4 flex flex-col gap-3">
            {session.logs.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 text-sm italic">
                尚未有紀錄...
              </div>
            )}
            {session.logs.map(log => (
              <div key={log.id} className="text-xs border-l-2 border-slate-700 pl-3 py-1 animate-fadeIn">
                <div className="text-slate-500 mb-0.5">{log.timestamp.toLocaleTimeString()}</div>
                <div>
                  <span className="font-bold text-slate-300 mr-2">{log.label}</span>
                  {log.value && <span className="text-amber-500/80">{log.value}</span>}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer Controls */}
      <footer className={`glass-effect p-4 border-t border-slate-800 transition-colors ${isEngagementAlert ? 'flash-alert' : ''}`}>
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* Engagement Slider */}
          <div className="md:col-span-5 flex items-center gap-4">
            <span className="text-xs font-bold text-slate-400 whitespace-nowrap">學生專注度:</span>
            <div className="flex-1 flex gap-2">
              <button 
                onClick={() => handleEngagementChange('High')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${session.engagement === 'High' ? 'bg-green-600 border-green-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-green-500'}`}
              >
                高
              </button>
              <button 
                onClick={() => handleEngagementChange('Medium')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${session.engagement === 'Medium' ? 'bg-yellow-600 border-yellow-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-yellow-500'}`}
              >
                中
              </button>
              <button 
                onClick={() => handleEngagementChange('Low')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${session.engagement === 'Low' ? 'bg-red-600 border-red-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-red-500'}`}
              >
                低
              </button>
            </div>
          </div>

          {/* Qualitative Note */}
          <form onSubmit={handleSendNote} className="md:col-span-7 flex gap-2">
            <input 
              name="noteInput"
              type="text" 
              placeholder="輸入觀課備註..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
            <button 
              type="submit"
              className="klimt-gradient px-6 py-2 rounded-xl text-sm font-bold text-white shadow-lg active:scale-95 transition-transform"
            >
              傳送
            </button>
          </form>
        </div>
      </footer>

      {/* Summary Modal */}
      {showSummary && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-amber-500/30 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl relative">
            {/* Modal Klimt Header */}
            <div className="klimt-gradient p-6 text-center relative overflow-hidden">
               <div className="absolute inset-0 opacity-20 pointer-events-none">
                  <svg width="100%" height="100%"><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="none" stroke="gold" strokeWidth="0.5"/></pattern><rect width="100%" height="100%" fill="url(#grid)"/></svg>
               </div>
               <h3 className="text-2xl font-bold tracking-widest">觀課結案報告</h3>
               <p className="text-amber-200 text-sm mt-1">{session.subject} • {session.startTime?.toLocaleDateString()}</p>
            </div>
            
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-slate-500 text-xs mb-1 uppercase tracking-wider">總計時</div>
                  <div className="text-2xl font-mono text-amber-500">
                    {formatSeconds(session.modes.reduce((acc, curr) => acc + curr.duration, 0))}
                  </div>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-slate-500 text-xs mb-1 uppercase tracking-wider">主要模式</div>
                  <div className="text-xl font-bold">
                    {session.modes.reduce((prev, current) => (prev.duration > current.duration) ? prev : current).name}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-amber-500 mb-2 border-b border-slate-800 pb-1">行為統計</h4>
                <div className="grid grid-cols-2 gap-2">
                  {session.actions.map(a => (
                    <div key={a.id} className="flex justify-between items-center bg-slate-950/50 p-2 rounded-lg">
                      <span className="text-slate-400">{a.name}</span>
                      <span className="font-mono font-bold text-red-500">{a.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-amber-500 mb-2 border-b border-slate-800 pb-1">模式分佈</h4>
                <div className="space-y-2">
                  {session.modes.map(m => (
                    <div key={m.id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>{m.name}</span>
                        <span className="font-mono">{formatSeconds(m.duration)}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-amber-500 transition-all duration-1000" 
                          style={{ width: `${(m.duration / Math.max(1, session.modes.reduce((a, b) => a + b.duration, 0))) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-950/50 border-t border-slate-800 flex gap-4">
              <button 
                onClick={copyToClipboard}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-all active:scale-95"
              >
                複製紀錄
              </button>
              <button 
                onClick={downloadTxt}
                className="flex-1 py-3 rust-gradient hover:opacity-90 rounded-xl font-bold transition-all active:scale-95"
              >
                下載 TXT
              </button>
              <button 
                onClick={() => setShowSummary(false)}
                className="px-6 py-3 border border-slate-700 hover:border-slate-500 rounded-xl font-bold transition-all active:scale-95"
              >
                關閉
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
