import React from 'react';
import { useAudio } from '../../context/AudioContext';

export const ToastNotice: React.FC = () => {
  const { noticeMessage } = useAudio();
  if (!noticeMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed toast-safe-pos left-1/2 -translate-x-1/2 z-[90] px-4 py-2.5 rounded-xl bg-zinc-900/95 text-zinc-100 text-xs font-medium border border-white/10 shadow-xl backdrop-blur-md whitespace-nowrap pointer-events-none"
    >
      {noticeMessage}
    </div>
  );
};
