'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useEntities } from '../../hooks/useEntity';
import { useHotkey } from '../../hooks/useHotkeys';
import { CommandPalette } from '../primitives/CommandPalette';
import { 
  LayoutDashboard, FileText, Calendar, Compass, Quote, 
  BookOpen, Target, Clock, Sparkles, Database, Menu, Star, Search, ChevronLeft, ChevronRight, Command
} from 'lucide-react';
import { EntityType } from '../../types/entity';

// Import features (we will create these next)
import { Dashboard } from '../../features/Dashboard';
import { BrainDump } from '../../features/BrainDump';
import { Journal } from '../../features/Journal';
import { KnowledgeGarden } from '../../features/KnowledgeGarden';
import { QuoteVault } from '../../features/QuoteVault';
import { ReadingLibrary } from '../../features/ReadingLibrary';
import { ProjectsModule } from '../../features/ProjectsModule';
import { WritingStudio } from '../../features/WritingStudio';
import { TimelineView } from '../../features/TimelineView';
import { VisionBoard } from '../../features/VisionBoard';
import { SettingsModule } from '../../features/SettingsModule';

interface NavigationContextProps {
  activeView: string;
  activeEntityId?: string;
  navigate: (view: string, entityId?: string) => void;
}

const NavigationContext = createContext<NavigationContextProps | undefined>(undefined);

export const useNavigation = () => {
  const context = useContext(NavigationContext);
  if (!context) throw new Error('useNavigation must be used within a NavigationProvider');
  return context;
};

export const AppShell: React.FC = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const [activeEntityId, setActiveEntityId] = useState<string | undefined>(undefined);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Fetch favorite entities to list in the sidebar (Notion/Arc style)
  const { entities: favorites } = useEntities({ favorite: true });

  const navigate = (view: string, entityId?: string) => {
    setActiveView(view);
    setActiveEntityId(entityId);
    
    // Polish: Record visit in localStorage for CommandPalette Recents
    if (entityId) {
      recordRecentVisit(entityId);
    }
  };

  const recordRecentVisit = (id: string) => {
    // We will resolve the title and type in the background or just save it
    // But since we can fetch the entity directly from Dexie inside CommandPalette,
    // we only store the basic info here.
    // Fetch target entity to get details
    import('../../lib/db').then(({ db }) => {
      db.entities.get(id).then((entity) => {
        if (!entity) return;
        
        const recentsStr = localStorage.getItem('pkos-recent-visits') || '[]';
        let recents: Array<{ id: string; title: string; type: EntityType }> = [];
        try {
          recents = JSON.parse(recentsStr);
        } catch (e) {
          recents = [];
        }
        
        // Remove existing and prepend new
        recents = recents.filter((item) => item.id !== id);
        recents.unshift({ id: entity.id, title: entity.title, type: entity.type });
        
        // Cap at 5 items
        localStorage.setItem('pkos-recent-visits', JSON.stringify(recents.slice(0, 5)));
      });
    });
  };

  // Register Global Keyboard Shortcuts
  useHotkey('ctrl+k', () => setCommandPaletteOpen(true));
  useHotkey('alt+shift+d', () => navigate('dashboard'));
  useHotkey('alt+shift+n', () => navigate('notes'));
  useHotkey('alt+shift+j', () => navigate('journal'));

  // Sidebar Menu Items config
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, color: 'text-zinc-300' },
    { id: 'notes', label: 'Brain Dump', icon: <FileText className="w-4 h-4" />, color: 'text-blue-400' },
    { id: 'journal', label: 'Journal', icon: <Calendar className="w-4 h-4" />, color: 'text-emerald-400' },
    { id: 'garden', label: 'Knowledge Garden', icon: <Compass className="w-4 h-4" />, color: 'text-violet-400' },
    { id: 'quotes', label: 'Quote Vault', icon: <Quote className="w-4 h-4" />, color: 'text-rose-400' },
    { id: 'library', label: 'Reading Library', icon: <BookOpen className="w-4 h-4" />, color: 'text-amber-400' },
    { id: 'projects', label: 'Projects', icon: <Target className="w-4 h-4" />, color: 'text-indigo-400' },
    { id: 'studio', label: 'Writing Studio', icon: <FileText className="w-4 h-4 text-orange-400" />, color: 'text-orange-400' },
    { id: 'timeline', label: 'Timeline', icon: <Clock className="w-4 h-4" />, color: 'text-sky-400' },
    { id: 'vision', label: 'Vision Board', icon: <Sparkles className="w-4 h-4" />, color: 'text-fuchsia-400' },
    { id: 'settings', label: 'System Settings', icon: <Database className="w-4 h-4" />, color: 'text-zinc-500' }
  ];

  const getEntityIcon = (type: EntityType) => {
    const icons: Record<EntityType, string> = {
      note: '📝',
      journal: '📅',
      quote: '💬',
      reading: '📚',
      project: '🎯',
      timeline: '⏳',
      vision: '👁️',
      attachment: '📎',
      tag: '🏷️',
      person: '👤',
      source: '📖'
    };
    return icons[type] || '📄';
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'notes':
        return <BrainDump initialEntityId={activeEntityId} />;
      case 'journal':
        return <Journal />;
      case 'garden':
        return <KnowledgeGarden />;
      case 'quotes':
        return <QuoteVault initialEntityId={activeEntityId} />;
      case 'library':
        return <ReadingLibrary initialEntityId={activeEntityId} />;
      case 'projects':
        return <ProjectsModule initialEntityId={activeEntityId} />;
      case 'studio':
        return <WritingStudio />;
      case 'timeline':
        return <TimelineView />;
      case 'vision':
        return <VisionBoard />;
      case 'settings':
        return <SettingsModule />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <NavigationContext.Provider value={{ activeView, activeEntityId, navigate }}>
      <div className="flex h-screen w-screen bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
        
        {/* Collapsible Left Sidebar (Arc style) */}
        <aside
          className={`shrink-0 border-r border-zinc-900/80 bg-zinc-950 flex flex-col transition-all duration-300 relative ${
            sidebarOpen ? 'w-64' : 'w-0 border-r-0 -translate-x-full'
          }`}
        >
          {/* Header */}
          <div className="h-14 flex items-center px-4 border-b border-zinc-900/60 justify-between shrink-0 select-none">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center font-bold text-zinc-950 text-sm shadow-md shadow-violet-950/20">
                Ω
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-300 font-mono bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">
                Observatory OS
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1 rounded hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-0.5 scrollbar-none">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                    active
                      ? 'bg-zinc-900 text-zinc-100 shadow-inner border-l-2 border-violet-500'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40'
                  }`}
                >
                  <span className={`${item.color} shrink-0`}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Notion-style Favorites list */}
            {favorites.length > 0 && (
              <div className="pt-6 space-y-1">
                <div className="px-3 py-1.5 text-[10px] font-bold text-zinc-600 uppercase tracking-widest flex items-center gap-1.5 font-mono select-none">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500/20" />
                  <span>Favorites</span>
                </div>
                {favorites.map((fav) => {
                  const viewMap: Record<EntityType, string> = {
                    note: 'notes',
                    journal: 'journal',
                    quote: 'quotes',
                    reading: 'library',
                    project: 'projects',
                    timeline: 'timeline',
                    vision: 'vision',
                    attachment: 'notes',
                    tag: 'notes',
                    person: 'notes',
                    source: 'notes'
                  };
                  return (
                    <button
                      key={fav.id}
                      onClick={() => navigate(viewMap[fav.type] || 'dashboard', fav.id)}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30 transition-all truncate"
                    >
                      <span className="shrink-0 text-sm">{getEntityIcon(fav.type)}</span>
                      <span className="truncate">{fav.title}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </nav>

          {/* Sync status footer */}
          <div className="p-3 border-t border-zinc-900/60 flex items-center justify-between text-[10px] text-zinc-500 font-mono shrink-0 select-none">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Local DB Active
            </span>
            <span className="bg-zinc-900 px-1 py-0.5 rounded border border-zinc-850 text-zinc-600">v1.0.0</span>
          </div>
        </aside>

        {/* Closed Sidebar Toggle Trigger Button */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="fixed bottom-4 left-4 z-40 w-8 h-8 rounded-full border border-zinc-800 bg-zinc-900/90 backdrop-blur-md flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850 transition-all shadow-xl hover:scale-105"
            title="Expand Sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Right side contents */}
        <main className="flex-1 flex flex-col overflow-hidden bg-zinc-950 relative">
          
          {/* Top Bar / Header */}
          <header className="h-14 border-b border-zinc-900/50 bg-zinc-950/40 backdrop-blur-md flex items-center px-6 justify-between shrink-0 select-none z-30">
            <div className="flex items-center gap-4">
              {/* Menu toggler if sidebar closed */}
              {!sidebarOpen && (
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-1 rounded hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  <Menu className="w-4 h-4" />
                </button>
              )}
              {/* Breadcrumbs */}
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="text-zinc-500 font-mono">Observatory</span>
                <span className="text-zinc-700">/</span>
                <span className="text-zinc-200 capitalize tracking-wide font-mono">
                  {navItems.find((n) => n.id === activeView)?.label || activeView}
                </span>
              </div>
            </div>

            {/* Quick Actions Search Bar trigger */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setCommandPaletteOpen(true)}
                className="w-48 sm:w-64 bg-zinc-900/60 border border-zinc-850 hover:border-zinc-800/80 hover:bg-zinc-900 rounded-lg px-3 py-1.5 flex items-center justify-between text-left text-zinc-500 hover:text-zinc-400 transition-all cursor-pointer shadow-inner"
              >
                <div className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5" />
                  <span className="text-xs">Search brain...</span>
                </div>
                <div className="flex items-center gap-0.5 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800 select-none">
                  <Command className="w-2.5 h-2.5" />
                  <span className="text-[9px] font-bold font-mono">K</span>
                </div>
              </button>
            </div>
          </header>

          {/* Active Workspace View Area */}
          <div className="flex-1 overflow-y-auto bg-zinc-950/20 relative z-20">
            {renderActiveView()}
          </div>
        </main>

        {/* Global Command Palette */}
        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          onNavigate={navigate}
        />
      </div>
    </NavigationContext.Provider>
  );
};
