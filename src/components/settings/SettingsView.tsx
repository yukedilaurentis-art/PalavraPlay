import React from 'react';
import { Monitor, Moon, Sun, Trash2 } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { ACCENT_COLORS, APP_ICON_URL } from '../../data/curatedTracks';
import { ThemeMode } from '../../types/player';
import { PWAInstallButton } from '../common/PWAInstallButton';

export const SettingsView: React.FC = () => {
  const { theme, updateTheme, clearHistory, clearRecentSearches, history, recentSearches } = useAudio();

  const modes: Array<{ id: ThemeMode; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'amoled', label: 'AMOLED', desc: 'Preto absoluto para economia OLED', icon: Moon },
    { id: 'dark', label: 'Escuro', desc: 'Contraste suave para ambientes internos', icon: Monitor },
    { id: 'light', label: 'Claro', desc: 'Leitura confortável à luz do dia', icon: Sun },
  ];

  return (
    <div className="flex flex-col gap-8 pb-36 md:pb-28 pt-safe max-w-3xl">
      <header>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Configurações</h1>
      </header>

      {/* Theme Mode */}
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-sm font-semibold text-ink-secondary">Tema de exibição</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = theme.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => updateTheme({ mode: m.id })}
                className={`p-4 rounded-2xl border text-left flex flex-col gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'accent-soft-bg border-[var(--accent-hex)]'
                    : 'bg-card border-subtle hover:bg-elevated'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${active ? 'accent-text' : 'text-ink-muted'}`} />
                  <span className="text-sm font-semibold text-ink">{m.label}</span>
                </div>
                <p className="text-xs text-ink-muted">{m.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Accent Colors */}
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-sm font-semibold text-ink-secondary">Cor de destaque</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {ACCENT_COLORS.map((color) => {
            const active = theme.accentColorId === color.id;
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => updateTheme({ accentColorId: color.id })}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                  active ? 'border-[var(--accent-hex)] bg-elevated' : 'border-subtle bg-card hover:bg-elevated'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-full border border-white/20"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="text-xs font-medium text-ink text-center leading-tight">
                  {color.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Storage & Privacy */}
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-sm font-semibold text-ink-secondary">Dados locais</h2>
        <div className="rounded-2xl border border-subtle bg-card divide-y divide-[var(--surface-border)] overflow-hidden">
          <div className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-ink">Histórico de reprodução</p>
              <p className="text-xs text-ink-muted tabular-nums">{history.length} itens salvos neste dispositivo</p>
            </div>
            <button
              type="button"
              onClick={clearHistory}
              disabled={history.length === 0}
              className="min-h-[40px] px-3.5 rounded-xl bg-elevated border border-subtle text-xs font-medium text-ink hover:text-rose-400 disabled:opacity-40 flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          </div>
          <div className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-ink">Pesquisas recentes</p>
              <p className="text-xs text-ink-muted tabular-nums">{recentSearches.length} termos salvos</p>
            </div>
            <button
              type="button"
              onClick={clearRecentSearches}
              disabled={recentSearches.length === 0}
              className="min-h-[40px] px-3.5 rounded-xl bg-elevated border border-subtle text-xs font-medium text-ink hover:text-rose-400 disabled:opacity-40 flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          </div>
        </div>
      </section>

      {/* About & Web App Install */}
      <section className="p-5 rounded-2xl border border-subtle bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={APP_ICON_URL}
            alt="PalavraPlay"
            className="w-12 h-12 rounded-2xl object-cover border border-subtle shrink-0"
          />
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-ink">PalavraPlay</h3>
            <p className="text-xs text-ink-secondary mt-0.5">
              Versão 2.0.0 · Feito para cristãos · Sem fins lucrativos
            </p>
          </div>
        </div>
        <div className="shrink-0">
          <PWAInstallButton />
        </div>
      </section>
    </div>
  );
};
