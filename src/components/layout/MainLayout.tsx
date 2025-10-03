'use client';

import { useLyricsStore } from '@/store/lyricsStore';
import { ProjectSidebar } from '@/components/sidebar/ProjectSidebar';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { LyricsEditor } from '@/components/editor/LyricsEditor';
import { LyricsPreview } from '@/components/preview/LyricsPreview';
import { Button } from '@/components/ui/Button';
import { MessageSquare, Edit, Eye } from 'lucide-react';

export function MainLayout() {
  const { activeTab, setActiveTab, sidebarOpen, currentProject } = useLyricsStore();

  const tabs = [
    { id: 'chat' as const, label: 'Chat', icon: MessageSquare },
    { id: 'editor' as const, label: 'Editor', icon: Edit },
    { id: 'preview' as const, label: 'Preview', icon: Eye },
  ];

  return (
    <div className="h-screen flex bg-gray-50">
      {/* Sidebar */}
      <ProjectSidebar />

      {/* Main Content */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          sidebarOpen ? 'lg:ml-80' : 'ml-0'
        }`}
      >
        {/* Header */}
        <header className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {currentProject?.name || 'Lyrics Prompter'}
              </h1>
              {currentProject?.lyrics.title && (
                <p className="text-sm text-gray-600">
                  {currentProject.lyrics.title}
                </p>
              )}
            </div>

            {/* Tab Navigation */}
            <nav className="flex bg-gray-100 rounded-lg p-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                      activeTab === tab.id
                        ? 'bg-white shadow-sm'
                        : 'hover:bg-gray-200'
                    }`}
                  >
                    <Icon size={16} className="mr-2" />
                    {tab.label}
                  </Button>
                );
              })}
            </nav>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-4 overflow-hidden">
          {activeTab === 'chat' && <ChatPanel />}
          {activeTab === 'editor' && <LyricsEditor />}
          {activeTab === 'preview' && <LyricsPreview />}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 p-3">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center gap-4">
              <span>
                Projetos: {useLyricsStore.getState().projects.length}
              </span>
              {currentProject && (
                <span>
                  Seções: {currentProject.lyrics.verses.length}
                </span>
              )}
            </div>
            <div>
              Feito com ❤️ para músicos brasileiros
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}