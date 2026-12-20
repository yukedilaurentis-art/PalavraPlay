import React from 'react';
import { Home, Library, Search, Settings } from 'lucide-react';
import { ActiveTab } from '../../types/player';
import { useAudio } from '../../context/AudioContext';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'search', label: 'Buscar', icon: Search },
  { id: 'library', label: 'Biblioteca', icon: Library },
  { id: 'settings', label: 'Ajustes', icon: Settings },
];

export const MobileBottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useAudio();

  return (
    <nav
      aria-label="Navegação inferior"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-subtle bg-card/90 backdrop-blur-lg pb-safe"
    >
      <div className="grid grid-cols-4 h-16">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors accent-ring ${
                active ? 'accent-text' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
