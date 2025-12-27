
import React from 'react';
import { Subject } from './types';

export const SUBJECTS: Subject[] = ['國文', '英文', '數學', '社會', '自然', '健體', '藝文', '綜合', '科技', '其他'];

export const INITIAL_MODES = [
  { id: 'lecture', name: '講述教學', duration: 0 },
  { id: 'group', name: '小組討論', duration: 0 },
  { id: 'practice', name: '實作/演算', duration: 0 },
  { id: 'digital', name: '數位運用', duration: 0 },
];

export const INITIAL_ACTIONS = [
  { id: 'encourage', name: '正向鼓勵', count: 0 },
  { id: 'correct', name: '糾正規範', count: 0 },
  { id: 'open_q', name: '開放提問', count: 0 },
  { id: 'closed_q', name: '封閉提問', count: 0 },
  { id: 'patrol', name: '巡視走動', count: 0 },
];

export const StartIcon = () => (
  <svg width="64" height="64" viewBox="0 0 100 100" className="drop-shadow-lg">
    <defs>
      <linearGradient id="amberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#fbbf24', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#d97706', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    <circle 
      cx="50" cy="50" r="45" 
      fill="none" 
      stroke="#fbbf24" 
      strokeWidth="1" 
      strokeDasharray="4 4" 
      className="animate-rotate-dashed origin-center"
    />
    <path 
      d="M40 30 L70 50 L40 70 Z" 
      fill="url(#amberGrad)" 
      stroke="#92400e" 
      strokeWidth="1"
    />
  </svg>
);

export const StopIcon = () => (
  <svg width="64" height="64" viewBox="0 0 100 100" className="drop-shadow-lg">
    <defs>
      <linearGradient id="rustGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#991b1b', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#7f1d1d', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    <rect 
      x="15" y="15" width="70" height="70" rx="4"
      fill="none" 
      stroke="#991b1b" 
      strokeWidth="1" 
      strokeDasharray="2 6"
      className="animate-pulse"
    />
    <rect 
      x="30" y="30" width="40" height="40" rx="2"
      fill="url(#rustGrad)" 
      stroke="#450a0a" 
      strokeWidth="1"
    />
  </svg>
);

export const LogoIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#fbbf24" strokeWidth="2"/>
    <path d="M12 6V12L16 14" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);
