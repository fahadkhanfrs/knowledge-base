'use client';

import React, { useState, useEffect } from 'react';
import { useEntities, useEntityActions } from '../hooks/useEntity';
import { useNavigation } from '../components/layout/AppShell';
import { renderMarkdown } from '../utils/markdown';
import { 
  FileText, Calendar, Quote, Target, Clock, Sparkles, 
  CheckSquare, Plus, ArrowRight, BookOpen, Flame, Activity, Code 
} from 'lucide-react';
import { BaseEntity } from '../types/entity';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export const Dashboard: React.FC = () => {
  const { navigate } = useNavigation();
  const { entities: notes } = useEntities({ type: 'note' });
  const { entities: projects } = useEntities({ type: 'project' });
  const { entities: quotes } = useEntities({ type: 'quote' });
  const { entities: readings } = useEntities({ type: 'reading' });
  const { createEntity } = useEntityActions();

  const [quickCaptureText, setQuickCaptureText] = useState('');
  const [focusText, setFocusText] = useState('');
  const [focusCompleted, setFocusCompleted] = useState(false);
  const [randomQuote, setRandomQuote] = useState<BaseEntity | null>(null);

  // Load Focus of the day from localStorage
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const savedFocus = localStorage.getItem(`pkos-focus-${today}`);
    if (savedFocus) {
      try {
        const { text, completed } = JSON.parse(savedFocus);
        const handle = setTimeout(() => {
          setFocusText(text);
          setFocusCompleted(completed);
        }, 0);
        return () => clearTimeout(handle);
      } catch {
        // Ignore
      }
    }
  }, []);

  const saveFocus = (text: string, completed: boolean) => {
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(`pkos-focus-${today}`, JSON.stringify({ text, completed }));
    setFocusText(text);
    setFocusCompleted(completed);
  };

  // Select a random quote on mount or quotes load
  useEffect(() => {
    if (quotes.length > 0) {
      const idx = Math.floor(Math.random() * quotes.length);
      const handle = setTimeout(() => {
        setRandomQuote(quotes[idx]);
      }, 0);
      return () => clearTimeout(handle);
    }
  }, [quotes]);

  const handleQuickCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCaptureText.trim()) return;

    // Create a new note from quick capture
    const title = quickCaptureText.trim().split('\n')[0].slice(0, 30) + '...';
    await createEntity(
      'note',
      title.startsWith('#') ? title.replace('#', '').trim() : 'Quick Capture: ' + title,
      `# Quick Capture\n\nCaptured on ${new Date().toLocaleString()}\n\n${quickCaptureText}`,
      { path: 'Unsorted' },
      ['quick-capture']
    );
    setQuickCaptureText('');
    alert('Captured successfully to Brain Dump!');
  };

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good morning';
    if (hours < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const todayStr = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // Mock chart data for trackers
  const codingData = [
    { name: 'Mon', hours: 4.2 },
    { name: 'Tue', hours: 5.5 },
    { name: 'Wed', hours: 3.1 },
    { name: 'Thu', hours: 6.8 },
    { name: 'Fri', hours: 4.5 },
    { name: 'Sat', hours: 5.0 },
    { name: 'Sun', hours: 2.0 }
  ];

  const weightData = [
    { name: 'Week 1', weight: 78.5 },
    { name: 'Week 2', weight: 78.1 },
    { name: 'Week 3', weight: 77.8 },
    { name: 'Week 4', weight: 77.5 },
    { name: 'Week 5', weight: 77.0 },
    { name: 'Week 6', weight: 76.8 }
  ];

  // Habits tracked for the week (checkboxes)
  const [habits, setHabits] = useState([
    { id: '1', label: 'Morning Prayers', completed: [true, true, true, false, true, true, false] },
    { id: '2', label: 'Read 10 Pages', completed: [true, false, true, true, false, true, false] },
    { id: '3', label: 'Coding Practice', completed: [true, true, true, true, true, false, false] },
    { id: '4', label: 'Workout / Cardio', completed: [false, true, false, true, false, true, false] }
  ]);

  const toggleHabitDay = (habitId: string, dayIdx: number) => {
    setHabits(prev => prev.map(h => {
      if (h.id === habitId) {
        const next = [...h.completed];
        next[dayIdx] = !next[dayIdx];
        return { ...h, completed: next };
      }
      return h;
    }));
  };

  return (
    <div className="p-6 md:p-8 space-y-8 select-none max-w-7xl mx-auto">
      {/* Greetings Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900/60 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <span>{getGreeting()}, Explorer</span>
            <span className="animate-pulse">✨</span>
          </h1>
          <p className="text-xs text-zinc-500 font-mono mt-1">{todayStr}</p>
        </div>
        <button
          onClick={() => navigate('journal')}
          className="flex items-center gap-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-zinc-950 px-4 py-2 rounded-xl transition-all shadow-md shadow-emerald-950/20 max-w-fit"
        >
          <Calendar className="w-4 h-4" />
          <span>Write Daily Reflection</span>
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Capturing & Quotes */}
        <div className="space-y-6">
          {/* Quick Capture Box */}
          <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>Quick Capture</span>
            </h3>
            <form onSubmit={handleQuickCapture} className="space-y-3">
              <textarea
                value={quickCaptureText}
                onChange={(e) => setQuickCaptureText(e.target.value)}
                placeholder="What is on your mind? Jot it down instantly..."
                rows={3}
                className="w-full bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3 text-xs text-zinc-200 placeholder-zinc-650 outline-none focus:border-violet-500/50 transition-colors resize-none leading-relaxed"
              />
              <button
                type="submit"
                disabled={!quickCaptureText.trim()}
                className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800/40 disabled:text-zinc-600 text-zinc-950 font-semibold py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Capture thought
              </button>
            </form>
          </div>

          {/* Daily Quote Widget */}
          <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 shadow-sm space-y-4 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <Quote className="w-4 h-4 text-rose-400" />
              <span>Inspiration of the Day</span>
            </h3>
            {randomQuote ? (
              <div className="space-y-3">
                <p className="text-xs text-zinc-200 leading-relaxed italic pr-4 select-text">
                  &quot;{randomQuote.content}&quot;
                </p>
                <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1">
                  <span className="font-semibold text-rose-400/85">
                    — {randomQuote.metadata.authorName || 'Unknown'}
                  </span>
                  {randomQuote.metadata.sourceName && (
                    <span className="font-mono bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800">
                      {randomQuote.metadata.sourceName}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-zinc-200 leading-relaxed italic pr-4">
                  &quot;Indeed, with hardship [will be] ease.&quot;
                </p>
                <div className="text-[10px] text-rose-400/85 font-semibold">— Quran [94:6]</div>
              </div>
            )}
          </div>
        </div>

        {/* Column 2: Focus & Projects */}
        <div className="space-y-6">
          {/* Today's Focus */}
          <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span>{"Today's Focus"}</span>
            </h3>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={focusCompleted}
                onChange={(e) => saveFocus(focusText, e.target.checked)}
                className="w-4 h-4 rounded border-zinc-700 bg-zinc-950 text-emerald-500 focus:ring-emerald-500/30 cursor-pointer"
              />
              <input
                type="text"
                value={focusText}
                onChange={(e) => saveFocus(e.target.value, focusCompleted)}
                placeholder="What is your singular objective today?"
                className={`flex-1 bg-transparent border-none p-0 outline-none text-xs text-zinc-200 placeholder-zinc-650 focus:ring-0 ${
                  focusCompleted ? 'line-through text-zinc-500' : ''
                }`}
              />
            </div>
          </div>

          {/* Current Projects */}
          <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-400" />
                <span>Active Projects</span>
              </h3>
              <button
                onClick={() => navigate('projects')}
                className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                View All
              </button>
            </div>
            <div className="space-y-3.5">
              {projects.length === 0 ? (
                <div className="text-xs text-zinc-500 italic py-2">No active projects.</div>
              ) : (
                projects.slice(0, 3).map(proj => (
                  <div
                    key={proj.id}
                    onClick={() => navigate('projects', proj.id)}
                    className="group border border-zinc-850 hover:border-zinc-800 bg-zinc-950/20 hover:bg-zinc-950/40 p-3 rounded-xl transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold mb-2">
                      <span className="text-zinc-200 group-hover:text-zinc-50 transition-colors truncate max-w-[70%]">
                        {proj.title}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">{proj.metadata.progress || 0}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-850">
                      <div
                        className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                        style={{ width: `${proj.metadata.progress || 0}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Column 3: Recent Activity & Logs */}
        <div className="space-y-6">
          {/* Recent Notes */}
          <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                <span>Recent Observations</span>
              </h3>
              <button
                onClick={() => navigate('notes')}
                className="text-[10px] font-bold text-blue-400 hover:text-blue-300 transition-colors"
              >
                View All
              </button>
            </div>
            <div className="space-y-2.5">
              {notes.length === 0 ? (
                <div className="text-xs text-zinc-500 italic py-2">No notes created yet.</div>
              ) : (
                notes.slice(0, 4).map(note => (
                  <button
                    key={note.id}
                    onClick={() => navigate('notes', note.id)}
                    className="w-full text-left px-3 py-2 border border-zinc-850 hover:border-zinc-800 bg-zinc-950/20 hover:bg-zinc-950/40 rounded-xl transition-all flex items-center justify-between text-xs font-semibold text-zinc-300 hover:text-zinc-50"
                  >
                    <span className="truncate max-w-[80%]">{note.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-zinc-500 transition-opacity" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Trackers Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 border-t border-zinc-900/60 pt-8">
        
        {/* Habit Tracker Widget */}
        <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>Weekly Habits Tracker</span>
          </h3>
          <div className="space-y-3">
            <div className="grid grid-cols-8 text-[9px] font-mono text-zinc-500 font-bold uppercase select-none border-b border-zinc-900 pb-1 shrink-0">
              <span className="col-span-2">Habit</span>
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
                <span key={idx} className="text-center">{day}</span>
              ))}
            </div>
            
            {habits.map(habit => (
              <div key={habit.id} className="grid grid-cols-8 items-center text-xs">
                <span className="col-span-2 font-semibold text-zinc-300 truncate pr-1" title={habit.label}>
                  {habit.label}
                </span>
                {habit.completed.map((done, dayIdx) => (
                  <div key={dayIdx} className="flex justify-center">
                    <button
                      onClick={() => toggleHabitDay(habit.id, dayIdx)}
                      className={`w-3.5 h-3.5 rounded border transition-all ${
                        done
                          ? 'bg-orange-500 border-orange-600 shadow-sm shadow-orange-950/20'
                          : 'bg-zinc-950 border-zinc-850 hover:bg-zinc-900'
                      }`}
                      title={done ? 'Mark incomplete' : 'Mark completed'}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Coding Hours Chart */}
        <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2 mb-1 shrink-0">
            <Code className="w-4 h-4 text-violet-400" />
            <span>Weekly Coding Hours</span>
          </h3>
          <div className="h-36 w-full shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={codingData}>
                <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
                <YAxis stroke="#52525b" fontSize={9} tickLine={false} width={15} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                  labelStyle={{ color: '#a1a1aa', fontSize: 10, fontWeight: 'bold' }}
                  itemStyle={{ color: '#a78bfa', fontSize: 11 }}
                />
                <Bar dataKey="hours" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weight Tracker Chart */}
        <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between md:col-span-2 xl:col-span-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2 mb-1 shrink-0">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Weight Progress Tracker</span>
          </h3>
          <div className="h-36 w-full shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightData}>
                <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
                <YAxis stroke="#52525b" fontSize={9} tickLine={false} domain={['dataMin - 1', 'dataMax + 1']} width={25} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                  labelStyle={{ color: '#a1a1aa', fontSize: 10, fontWeight: 'bold' }}
                  itemStyle={{ color: '#10b981', fontSize: 11 }}
                />
                <Line type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3, fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};
