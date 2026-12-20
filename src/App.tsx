import React from 'react';
import { AudioProvider, useAudio } from './context/AudioContext';
import { DesktopSidebar } from './components/navigation/DesktopSidebar';
import { MobileBottomNav } from './components/navigation/MobileBottomNav';
import { HomeView } from './components/home/HomeView';
import { SearchView } from './components/search/SearchView';
import { LibraryView } from './components/library/LibraryView';
import { SettingsView } from './components/settings/SettingsView';
import { HiddenYouTubeEngine } from './components/player/HiddenYouTubeEngine';
import { MiniPlayer } from './components/player/MiniPlayer';
import { FullPlayerModal } from './components/player/FullPlayerModal';
import { QueueDrawer } from './components/player/QueueDrawer';
import { ChannelModal } from './components/modals/ChannelModal';
import { AddToPlaylistModal } from './components/modals/AddToPlaylistModal';
import { SleepTimerModal } from './components/modals/SleepTimerModal';
import { ShareModal } from './components/modals/ShareModal';
import { ToastNotice } from './components/common/ToastNotice';

const AppShell: React.FC = () => {
  const { activeTab } = useAudio();

  return (
    <div className="min-h-screen bg-app text-ink flex">
      <DesktopSidebar />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-5 lg:pt-7 pb-safe md:pb-0 max-w-[1440px]">
        {activeTab === 'home' && <HomeView />}
        {activeTab === 'search' && <SearchView />}
        {activeTab === 'library' && <LibraryView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      <MobileBottomNav />
      <MiniPlayer />
      <FullPlayerModal />
      <QueueDrawer />
      <ChannelModal />
      <AddToPlaylistModal />
      <SleepTimerModal />
      <ShareModal />
      <HiddenYouTubeEngine />
      <ToastNotice />
    </div>
  );
};

export default function App() {
  return (
    <AudioProvider>
      <AppShell />
    </AudioProvider>
  );
}
