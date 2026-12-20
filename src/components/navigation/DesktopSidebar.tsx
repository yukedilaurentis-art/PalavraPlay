import React from 'react';
import { Home, Library, Search, Settings } from 'lucide-react';
import { ActiveTab } from '../../types/player';
import { useAudio } from '../../context/AudioContext';
import { APP_ICON_URL } from '../../data/curatedTracks';
import { PWAInstallButton } from '../common/PWAInstallButton';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'search', label: 'Buscar', icon: Search },
  { id: 'library', label: 'Biblioteca', icon: Library },
  { id: 'settings', label: 'Ajustes', icon: Settings },
];

export const DesktopSidebar: React.FC = () => {
  const { activeTab, setActiveTab, playlists, favorites } = useAudio();

  return (
    <aside className="hidden md:flex flex-col w-60 lg:w-64 shrink-0 h-screen sticky top-0 border-r border-subtle bg-card/70 backdrop-blur-md px-4 py-6 gap-8">
      <button
        type="button"
        onClick={() => setActiveTab('home')}
        className="flex items-center gap-3 px-2 text-left focus-visible:outline-none accent-ring rounded-xl"
      >
        <img
          src={APP_ICON_URL}
          alt="PalavraPlay"
          className="w-9 h-9 rounded-xl object-cover border border-subtle"
        />
        <span className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap">
          PalavraPlay
        </span>
      </button>

      <nav className="flex flex-col gap-1.5" aria-label="Navegação principal">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] flex items-center gap-3 px-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap accent-ring ${
                active
                  ? 'accent-soft-bg accent-text font-semibold'
                  : 'text-ink-secondary hover:text-ink hover:bg-elevated'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto pt-6 border-t border-subtle px-2 flex flex-col gap-3 text-xs text-ink-muted">
        <PWAInstallButton compact />
        <p className="font-medium text-ink-secondary">Sua Coleção</p>
        <div className="flex items-center justify-between tabular-nums">
          <span>Favoritos</span>
          <span>{favorites.length}</span>
        </div>
        <div className="flex items-center justify-between tabular-nums">
          <span>Playlists</span>
          <span>{playlists.length}</span>
        </div>
      </div>
    </aside>
  );
};
