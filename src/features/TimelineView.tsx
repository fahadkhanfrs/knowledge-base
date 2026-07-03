'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from 'react';
import { useEntities, useEntityActions } from '../hooks/useEntity';
import { Timeline, TimelineItem } from '../components/primitives/Timeline';
import { Clock, Plus, X, Calendar, Compass, Award, Star, ListFilter } from 'lucide-react';

export const TimelineView: React.FC = () => {
  const { entities, loading } = useEntities({ type: 'timeline' });
  const { createEntity } = useEntityActions();

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<'milestone' | 'goal' | 'achievement' | 'life-event'>('milestone');
  const [reverseOrder, setReverseOrder] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;

    await createEntity(
      'timeline',
      title.trim(),
      description.trim(),
      { date, category },
      ['timeline', category]
    );

    setTitle('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setCategory('milestone');
    setShowAddForm(false);
  };

  // Convert BaseEntity to TimelineItem format
  const timelineItems: TimelineItem[] = entities.map(e => ({
    id: e.id,
    title: e.title,
    description: e.content,
    date: e.metadata.date || '',
    category: e.metadata.category || 'milestone'
  }));

  // Calculations for KPI widgets
  const milestoneCount = entities.filter(e => e.metadata.category === 'milestone').length;
  const achievementCount = entities.filter(e => e.metadata.category === 'achievement').length;
  const goalCount = entities.filter(e => e.metadata.category === 'goal').length;
  const lifeCount = entities.filter(e => e.metadata.category === 'life-event').length;

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto select-none">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <Clock className="w-5 h-5 text-sky-400" />
            <span>Chronological Lifeline</span>
          </h1>
          <p className="text-xs text-zinc-500 font-mono mt-0.5">
            Log major milestones, track bucket goals, and document achievements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Reverse Sort Toggle */}
          <button
            onClick={() => setReverseOrder(!reverseOrder)}
            className="p-2 rounded-lg border border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 transition-colors flex items-center gap-1 text-xs font-semibold"
            title="Toggle Sorting Direction"
          >
            <ListFilter className="w-4 h-4" />
            <span>{reverseOrder ? 'Newest First' : 'Oldest First'}</span>
          </button>
          
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 text-xs font-semibold bg-sky-655 hover:bg-sky-500 text-zinc-950 bg-sky-500 px-4 py-2 rounded-xl transition-all shadow-md shadow-sky-950/20"
          >
            <Plus className="w-4 h-4" />
            <span>Log Milestone</span>
          </button>
        </div>
      </div>

      {/* KPI Stats widgets grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Milestones', count: milestoneCount, icon: <Compass className="w-4 h-4 text-sky-400" />, bg: 'bg-sky-500/5 border-sky-500/10' },
          { label: 'Achievements', count: achievementCount, icon: <Award className="w-4 h-4 text-amber-400" />, bg: 'bg-amber-500/5 border-amber-500/10' },
          { label: 'Future Goals', count: goalCount, icon: <Star className="w-4 h-4 text-violet-400" />, bg: 'bg-violet-500/5 border-violet-500/10' },
          { label: 'Life Events', count: lifeCount, icon: <Calendar className="w-4 h-4 text-emerald-400" />, bg: 'bg-emerald-500/5 border-emerald-500/10' }
        ].map((stat, idx) => (
          <div key={idx} className={`p-3 border rounded-xl flex items-center justify-between ${stat.bg}`}>
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold font-mono">{stat.label}</span>
              <span className="text-lg font-bold text-zinc-300 mt-0.5">{stat.count}</span>
            </div>
            <div className="shrink-0 p-1.5 rounded-lg bg-zinc-950/40 border border-zinc-900">
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Add Event Modal overlay */}
      {showAddForm && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-5 relative shadow-2xl space-y-4">
            <button
              onClick={() => setShowAddForm(false)}
              className="absolute top-4 right-4 text-zinc-550 hover:text-zinc-350"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-sm font-semibold text-zinc-200">Log Milestone Event</h3>
            
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[10px] text-zinc-500 uppercase font-semibold font-mono tracking-wider">Event Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Launched Personal OS"
                  className="w-full bg-zinc-950 border border-zinc-850 focus:border-sky-500/50 rounded-xl px-3.5 py-2 text-xs text-zinc-200 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-500 uppercase font-semibold font-mono tracking-wider">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Elaborate details or achievements..."
                  rows={3}
                  className="w-full bg-zinc-950 border border-zinc-850 focus:border-sky-500/50 rounded-xl px-3.5 py-2 text-xs text-zinc-200 outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-500 uppercase font-semibold font-mono tracking-wider">Event Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-850 focus:border-sky-500/50 rounded-xl px-3.5 py-2 text-xs text-zinc-200 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-500 uppercase font-semibold font-mono tracking-wider">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-855 focus:border-sky-500/50 rounded-xl px-3.5 py-2 text-xs text-zinc-200 outline-none"
                  >
                    <option value="milestone">Milestone</option>
                    <option value="achievement">Achievement</option>
                    <option value="goal">Future Goal</option>
                    <option value="life-event">Life Event</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-sky-500 hover:bg-sky-400 text-zinc-950 font-bold py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer mt-2"
              >
                <Plus className="w-4 h-4" />
                <span>Log to Timeline</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reusable Timeline primitive */}
      <div className="bg-zinc-900/10 border border-zinc-900 rounded-2xl p-6 shadow-inner">
        {loading ? (
          <div className="text-center text-xs text-zinc-650 italic py-8">Parsing lifeline...</div>
        ) : (
          <Timeline
            items={timelineItems}
            reverse={reverseOrder}
          />
        )}
      </div>

    </div>
  );
};
