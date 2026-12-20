import React from 'react';
import { Timer, X } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

const PRESETS = [10, 15, 30, 45, 60, 90];

export const SleepTimerModal: React.FC = () => {
  const {
    isSleepTimerOpen,
    setIsSleepTimerOpen,
    sleepTimerEndsAt,
    startSleepTimer,
    cancelSleepTimer,
  } = useAudio();

  if (!isSleepTimerOpen) return null;

  const remainingMin = sleepTimerEndsAt
    ? Math.max(1, Math.ceil((sleepTimerEndsAt - Date.now()) / 60_000))
    : null;

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setIsSleepTimerOpen(false)}
    >
      <div
        className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-card border border-subtle p-5 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 accent-text" />
            <h3 className="font-display text-lg font-bold text-ink">Temporizador</h3>
          </div>
          <button
            type="button"
            onClick={() => setIsSleepTimerOpen(false)}
            aria-label="Fechar"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-ink-secondary">
          {remainingMin
            ? `Pausa automática programada em cerca de ${remainingMin} min.`
            : 'Pause o áudio automaticamente para ouvir a Palavra antes de dormir.'}
        </p>

        <div className="grid grid-cols-3 gap-2">
          {PRESETS.map((min) => (
            <button
              key={min}
              type="button"
              onClick={() => {
                startSleepTimer(min);
                setIsSleepTimerOpen(false);
              }}
              className="min-h-[48px] rounded-xl bg-elevated border border-subtle hover:border-[var(--accent-hex)] text-sm font-semibold text-ink tabular-nums transition-colors"
            >
              {min} min
            </button>
          ))}
        </div>

        {sleepTimerEndsAt && (
          <button
            type="button"
            onClick={() => {
              cancelSleepTimer();
              setIsSleepTimerOpen(false);
            }}
            className="min-h-[44px] w-full rounded-xl bg-rose-500/15 text-rose-400 text-xs font-semibold"
          >
            Cancelar temporizador
          </button>
        )}
      </div>
    </div>
  );
};
