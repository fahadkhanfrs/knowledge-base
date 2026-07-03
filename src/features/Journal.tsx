'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useEntities, useEntity, useEntityActions } from '../hooks/useEntity';
import { MarkdownEditor } from '../components/primitives/MarkdownEditor';
import { Calendar, Smile, Plus, ArrowLeft, ArrowRight, BookOpen, Clock, Heart } from 'lucide-react';
import { BaseEntity } from '../types/entity';

export const Journal: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const { entities: journals, loading: listLoading } = useEntities({ type: 'journal' });
  const { createEntity } = useEntityActions();

  // Find if there is an entry for the selected date
  const selectedJournal = journals.find(j => j.metadata.date === selectedDate);
  const selectedJournalId = selectedJournal?.id;

  // Hydrate the entity hook
  const { entity, save: saveDbEntity, remove: deleteDbEntity, saving } = useEntity(selectedJournalId);

  // Local state for debounced editor
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('calm');
  const [isTyping, setIsTyping] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => {
      if (entity) {
        setContent(entity.content);
        setMood(entity.metadata.mood || 'calm');
      } else {
        setContent('');
        setMood('calm');
      }
    }, 0);
    return () => clearTimeout(handle);
  }, [entity, selectedJournalId]);

  const triggerAutoSave = (newContent: string, newMood: string) => {
    if (!entity) return;
    setIsTyping(true);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      await saveDbEntity({
        ...entity,
        content: newContent,
        metadata: {
          ...entity.metadata,
          mood: newMood
        },
        updatedAt: Date.now()
      });
      setIsTyping(false);
    }, 1000);
  };

  const handleContentChange = (val: string) => {
    setContent(val);
    triggerAutoSave(val, mood);
  };

  const handleMoodSelect = (selectedMood: string) => {
    setMood(selectedMood);
    triggerAutoSave(content, selectedMood);
  };

  const handleCreateEntry = async () => {
    const defaultTemplate = `# Daily Reflection - ${selectedDate}

### Gratitude List
1. 
2. 
3. 

### What went well today?
- 

### What could have gone better?
- 

### Focus for Tomorrow
- 
`;
    await createEntity(
      'journal',
      `Daily Reflection - ${selectedDate}`,
      defaultTemplate,
      { date: selectedDate, mood: 'calm' },
      ['journal', 'daily']
    );
  };

  const handleDeleteEntry = async () => {
    if (!selectedJournalId) return;
    if (confirm('Are you sure you want to delete this journal entry?')) {
      await deleteDbEntity();
    }
  };

  // Generate last 10 days for calendar strip
  const getDateStrip = () => {
    const dates = [];
    const today = new Date();
    for (let i = 9; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString(undefined, { weekday: 'short' });
      const dayNum = d.toLocaleDateString(undefined, { day: 'numeric' });
      dates.push({ iso, dayName, dayNum });
    }
    return dates;
  };

  const dateStrip = getDateStrip();

  const moodEmojis: Record<string, string> = {
    calm: '🧘',
    focused: '🎯',
    joyful: '☀️',
    tired: '🥱',
    anxious: '🌪️',
    excited: '⚡'
  };

  const moodColors: Record<string, string> = {
    calm: 'bg-teal-500/10 text-teal-400 border-teal-500/20 hover:bg-teal-500/15',
    focused: 'bg-violet-500/10 text-violet-400 border-violet-500/20 hover:bg-violet-500/15',
    joyful: 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/15',
    tired: 'bg-zinc-550/10 text-zinc-400 border-zinc-550/20 hover:bg-zinc-550/15',
    anxious: 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/15',
    excited: 'bg-pink-500/10 text-pink-400 border-pink-500/20 hover:bg-pink-500/15'
  };

  const activeMoodColors: Record<string, string> = {
    calm: 'bg-teal-500 text-zinc-950 border-teal-500 font-semibold',
    focused: 'bg-violet-500 text-zinc-950 border-violet-500 font-semibold',
    joyful: 'bg-amber-500 text-zinc-950 border-amber-500 font-semibold',
    tired: 'bg-zinc-100 text-zinc-950 border-zinc-100 font-semibold',
    anxious: 'bg-rose-500 text-zinc-950 border-rose-500 font-semibold',
    excited: 'bg-pink-500 text-zinc-950 border-pink-500 font-semibold'
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto select-none">
      
      {/* 1. Header with Calendar date selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <span>Daily Journal</span>
          </h1>
          <p className="text-xs text-zinc-500 font-mono mt-0.5">
            Record reflections, moods, and track achievements.
          </p>
        </div>
        
        {/* Date Input Pickers */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const d = new Date(selectedDate);
              d.setDate(d.getDate() - 1);
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-zinc-900 border border-zinc-850 hover:border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 font-mono focus:border-violet-500/50 outline-none"
          />
          <button
            onClick={() => {
              const d = new Date(selectedDate);
              d.setDate(d.getDate() + 1);
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Horizontal Date Strip */}
      <div className="flex gap-2 overflow-x-auto pb-2 shrink-0 scrollbar-none scrollbar-thin">
        {dateStrip.map((d) => {
          const active = d.iso === selectedDate;
          const hasEntry = journals.some(j => j.metadata.date === d.iso);
          return (
            <button
              key={d.iso}
              onClick={() => setSelectedDate(d.iso)}
              className={`flex flex-col items-center p-2.5 rounded-xl border text-center transition-all shrink-0 w-14 ${
                active
                  ? 'bg-violet-600 text-zinc-950 border-violet-500 font-bold scale-[1.03] shadow-md shadow-violet-950/20'
                  : 'bg-zinc-900/40 text-zinc-400 border-zinc-850 hover:border-zinc-800 hover:text-zinc-200'
              }`}
            >
              <span className={`text-[10px] uppercase font-mono tracking-wider ${active ? 'text-zinc-900' : 'text-zinc-500'}`}>
                {d.dayName}
              </span>
              <span className="text-sm font-semibold mt-1">{d.dayNum}</span>
              {hasEntry && !active && (
                <span className="w-1 h-1 rounded-full bg-violet-400 mt-1" />
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Main content workspace */}
      {entity ? (
        <div className="space-y-6">
          
          {/* Mood Selector panel */}
          <div className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <Smile className="w-4 h-4 text-emerald-400" />
              <span>How are you feeling today?</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {Object.keys(moodEmojis).map((m) => {
                const active = mood === m;
                return (
                  <button
                    key={m}
                    onClick={() => handleMoodSelect(m)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs capitalize transition-all duration-200 ${
                      active
                        ? activeMoodColors[m]
                        : `bg-zinc-950/40 border-zinc-850 text-zinc-400 ${moodColors[m]}`
                    }`}
                  >
                    <span>{moodEmojis[m]}</span>
                    <span>{m}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editor workspace */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <span>Daily Log Editor</span>
              </h3>
              <div className="flex items-center gap-3">
                <div className="text-[10px] text-zinc-500 font-mono">
                  {saving || isTyping ? (
                    <span className="text-amber-400/90 font-medium">Autosaving changes...</span>
                  ) : (
                    <span className="text-emerald-500/90 font-medium">Autosaved to disk</span>
                  )}
                </div>
                <button
                  onClick={handleDeleteEntry}
                  className="text-[10px] font-bold text-rose-500/80 hover:text-rose-400 hover:underline transition-colors"
                >
                  Delete Reflection
                </button>
              </div>
            </div>

            <div className="h-[450px]">
              <MarkdownEditor
                value={content}
                onChange={handleContentChange}
                saving={saving || isTyping}
                placeholder="How was today? Record gratitude, struggles, lessons..."
              />
            </div>
          </div>

        </div>
      ) : (
        /* Empty State */
        <div className="flex flex-col items-center justify-center text-center p-12 border border-dashed border-zinc-850 rounded-2xl bg-zinc-900/10 min-h-[300px]">
          <div className="w-12 h-12 rounded-xl bg-zinc-950/60 border border-zinc-850 flex items-center justify-center text-zinc-650 mb-4 shadow-inner">
            <Calendar className="w-6 h-6 text-emerald-400" />
          </div>
          <h4 className="text-sm font-semibold text-zinc-400 mb-1">No Journal Entry</h4>
          <p className="text-xs text-zinc-650 max-w-xs mb-5 leading-relaxed">
            {"You haven't recorded an observation or gratitude log for "} <span className="font-semibold text-zinc-300">{selectedDate}</span>.
          </p>
          <button
            onClick={handleCreateEntry}
            className="flex items-center gap-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-zinc-950 px-5 py-2.5 rounded-xl transition-all shadow-md shadow-emerald-950/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Start Daily Log</span>
          </button>
        </div>
      )}

      {/* 4. Previous reflections list */}
      <div className="border-t border-zinc-900/60 pt-6 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-400" />
          <span>Past Reflections</span>
        </h3>
        {journals.length === 0 ? (
          <div className="text-xs text-zinc-600 italic select-none">No past reflections logged yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {journals
              .filter(j => j.metadata.date !== selectedDate)
              .slice(0, 6)
              .map(j => (
                <div
                  key={j.id}
                  onClick={() => setSelectedDate(j.metadata.date)}
                  className="p-3 border border-zinc-850 hover:border-zinc-800 bg-zinc-900/10 hover:bg-zinc-900/30 rounded-xl cursor-pointer transition-all flex items-center justify-between text-xs"
                >
                  <div className="flex flex-col min-w-0 pr-2">
                    <span className="font-semibold text-zinc-300 truncate">{j.title}</span>
                    <span className="text-[10px] text-zinc-550 font-mono mt-0.5">{j.metadata.date}</span>
                  </div>
                  {j.metadata.mood && (
                    <span className="text-sm shrink-0" title={`Mood: ${j.metadata.mood}`}>
                      {moodEmojis[j.metadata.mood] || '🧘'}
                    </span>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>

    </div>
  );
};
