'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import React from 'react';
import { BaseEntity, EntityType } from '../../types/entity';
import { Calendar, Smile, BookOpen, Star, AlertCircle, TrendingUp, Folder, Compass, User, Link, FileText } from 'lucide-react';

interface PropertyEditorProps {
  entity: BaseEntity;
  onChange: (updatedEntity: BaseEntity) => void;
}

export const PropertyEditor: React.FC<PropertyEditorProps> = ({ entity, onChange }) => {
  const updateMetadata = (key: string, value: any) => {
    onChange({
      ...entity,
      metadata: {
        ...entity.metadata,
        [key]: value
      }
    });
  };

  const updateField = (key: keyof BaseEntity, value: any) => {
    onChange({
      ...entity,
      [key]: value
    });
  };

  const renderFieldRow = (label: string, icon: React.ReactNode, children: React.ReactNode) => (
    <div className="flex flex-col sm:flex-row sm:items-center py-3 border-b border-zinc-800/40 gap-2 sm:gap-4">
      <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium w-36 select-none shrink-0">
        {icon}
        <span>{label}</span>
      </div>
      <div className="flex-1 w-full">{children}</div>
    </div>
  );

  return (
    <div className="space-y-1 bg-zinc-900/20 rounded-xl p-4 border border-zinc-800/40">
      <h3 className="text-sm font-semibold text-zinc-300 mb-3 border-b border-zinc-800 pb-2">Properties</h3>

      {/* Title & Tags - Common to all entities */}
      {renderFieldRow(
        'Title',
        <FileText className="w-3.5 h-3.5 text-zinc-500" />,
        <input
          type="text"
          value={entity.title}
          onChange={(e) => updateField('title', e.target.value)}
          className="w-full bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
          placeholder="Entity title"
        />
      )}

      {renderFieldRow(
        'Tags',
        <Compass className="w-3.5 h-3.5 text-zinc-500" />,
        <input
          type="text"
          value={entity.tags.join(', ')}
          onChange={(e) => {
            const list = e.target.value
              .split(',')
              .map((t) => t.trim())
              .filter((t) => t.length > 0);
            updateField('tags', list);
          }}
          className="w-full bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
          placeholder="tag1, tag2, tag3"
        />
      )}

      {/* Note-Specific Properties */}
      {entity.type === 'note' && (
        <>
          {renderFieldRow(
            'Virtual Folder',
            <Folder className="w-3.5 h-3.5 text-blue-400" />,
            <input
              type="text"
              value={entity.metadata.path || ''}
              onChange={(e) => updateMetadata('path', e.target.value)}
              className="w-full bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
              placeholder="e.g. Engineering/Systems"
            />
          )}
        </>
      )}

      {/* Journal-Specific Properties */}
      {entity.type === 'journal' && (
        <>
          {renderFieldRow(
            'Journal Date',
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />,
            <input
              type="date"
              value={entity.metadata.date || ''}
              onChange={(e) => updateMetadata('date', e.target.value)}
              className="bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
            />
          )}
          {renderFieldRow(
            'Mood',
            <Smile className="w-3.5 h-3.5 text-emerald-400" />,
            <div className="flex flex-wrap gap-1.5">
              {['calm', 'focused', 'joyful', 'tired', 'anxious', 'excited'].map((mood) => {
                const colors: Record<string, string> = {
                  calm: 'bg-teal-500/10 text-teal-400 border-teal-500/20 hover:bg-teal-500/20',
                  focused: 'bg-violet-500/10 text-violet-400 border-violet-500/20 hover:bg-violet-500/20',
                  joyful: 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20',
                  tired: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20 hover:bg-zinc-500/20',
                  anxious: 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20',
                  excited: 'bg-pink-500/10 text-pink-400 border-pink-500/20 hover:bg-pink-500/20'
                };
                const activeColors: Record<string, string> = {
                  calm: 'bg-teal-500 text-zinc-950 font-semibold border-teal-500',
                  focused: 'bg-violet-500 text-zinc-950 font-semibold border-violet-500',
                  joyful: 'bg-amber-500 text-zinc-950 font-semibold border-amber-500',
                  tired: 'bg-zinc-100 text-zinc-950 font-semibold border-zinc-100',
                  anxious: 'bg-rose-500 text-zinc-950 font-semibold border-rose-500',
                  excited: 'bg-pink-500 text-zinc-950 font-semibold border-pink-500'
                };
                const active = entity.metadata.mood === mood;

                return (
                  <button
                    key={mood}
                    onClick={() => updateMetadata('mood', mood)}
                    className={`px-3 py-1 rounded-full text-xs border transition-all ${
                      active ? activeColors[mood] : `bg-zinc-950/40 border-zinc-800 text-zinc-400 ${colors[mood]}`
                    }`}
                  >
                    {mood}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Reading-Specific Properties */}
      {entity.type === 'reading' && (
        <>
          {renderFieldRow(
            'Author',
            <User className="w-3.5 h-3.5 text-amber-400" />,
            <input
              type="text"
              value={entity.metadata.author || ''}
              onChange={(e) => updateMetadata('author', e.target.value)}
              className="w-full bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
              placeholder="e.g. Martin Kleppmann"
            />
          )}
          {renderFieldRow(
            'Format Type',
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />,
            <select
              value={entity.metadata.readingType || 'book'}
              onChange={(e) => updateMetadata('readingType', e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500/50"
            >
              <option value="book">Book</option>
              <option value="paper">Research Paper</option>
              <option value="article">Article</option>
            </select>
          )}
          {renderFieldRow(
            'Reading Status',
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />,
            <div className="flex gap-1 bg-zinc-950 p-0.5 rounded-lg border border-zinc-800 max-w-fit">
              {['planned', 'reading', 'finished'].map((status) => {
                const active = entity.metadata.status === status;
                return (
                  <button
                    key={status}
                    onClick={() => updateMetadata('status', status)}
                    className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-all ${
                      active ? 'bg-zinc-800 text-zinc-100 shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          )}
          {renderFieldRow(
            'Personal Rating',
            <Star className="w-3.5 h-3.5 text-amber-400" />,
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => updateMetadata('rating', star)}
                  className="p-0.5 text-zinc-600 hover:text-amber-400 transition-colors"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= (entity.metadata.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-zinc-700'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs text-zinc-500 ml-1.5">({entity.metadata.rating || 0} / 5 stars)</span>
            </div>
          )}
        </>
      )}

      {/* Project-Specific Properties */}
      {entity.type === 'project' && (
        <>
          {renderFieldRow(
            'Progress',
            <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />,
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0"
                max="100"
                value={entity.metadata.progress || 0}
                onChange={(e) => updateMetadata('progress', parseInt(e.target.value))}
                className="w-full accent-indigo-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs font-semibold text-zinc-300 w-10 text-right">{entity.metadata.progress || 0}%</span>
            </div>
          )}
          {renderFieldRow(
            'Start Date',
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />,
            <input
              type="date"
              value={entity.metadata.startDate || ''}
              onChange={(e) => updateMetadata('startDate', e.target.value)}
              className="bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
            />
          )}
          {renderFieldRow(
            'End Date',
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />,
            <input
              type="date"
              value={entity.metadata.endDate || ''}
              onChange={(e) => updateMetadata('endDate', e.target.value)}
              className="bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
            />
          )}
        </>
      )}

      {/* Quote-Specific Properties */}
      {entity.type === 'quote' && (
        <>
          {renderFieldRow(
            'Source Type',
            <AlertCircle className="w-3.5 h-3.5 text-rose-400" />,
            <select
              value={entity.metadata.quoteType || 'quote'}
              onChange={(e) => updateMetadata('quoteType', e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500/50"
            >
              <option value="quote">Quote</option>
              <option value="verse">Quran Verse</option>
              <option value="hadith">Hadith</option>
              <option value="excerpt">Book Excerpt</option>
              <option value="advice">Professor Advice</option>
            </select>
          )}
          {renderFieldRow(
            'Author Name',
            <User className="w-3.5 h-3.5 text-rose-400" />,
            <input
              type="text"
              value={entity.metadata.authorName || ''}
              onChange={(e) => updateMetadata('authorName', e.target.value)}
              className="w-full bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
              placeholder="e.g. Prophet Muhammad (PBUH) or Tim O'Reilly"
            />
          )}
          {renderFieldRow(
            'Source Origin',
            <Link className="w-3.5 h-3.5 text-rose-400" />,
            <input
              type="text"
              value={entity.metadata.sourceName || ''}
              onChange={(e) => updateMetadata('sourceName', e.target.value)}
              className="w-full bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
              placeholder="e.g. Sahih Al-Bukhari or Chapter 2"
            />
          )}
        </>
      )}

      {/* Timeline-Specific Properties */}
      {entity.type === 'timeline' && (
        <>
          {renderFieldRow(
            'Timeline Date',
            <Calendar className="w-3.5 h-3.5 text-sky-400" />,
            <input
              type="date"
              value={entity.metadata.date || ''}
              onChange={(e) => updateMetadata('date', e.target.value)}
              className="bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
            />
          )}
          {renderFieldRow(
            'Event Category',
            <Compass className="w-3.5 h-3.5 text-sky-400" />,
            <select
              value={entity.metadata.category || 'milestone'}
              onChange={(e) => updateMetadata('category', e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500/50"
            >
              <option value="milestone">Milestone</option>
              <option value="achievement">Achievement</option>
              <option value="goal">Future Goal</option>
              <option value="life-event">Life Event</option>
            </select>
          )}
        </>
      )}

      {/* Vision Board Properties */}
      {entity.type === 'vision' && (
        <>
          {renderFieldRow(
            'Vision Section',
            <Compass className="w-3.5 h-3.5 text-fuchsia-400" />,
            <select
              value={entity.metadata.visionType || 'mission'}
              onChange={(e) => updateMetadata('visionType', e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500/50"
            >
              <option value="mission">Mission Statement</option>
              <option value="principle">Principle</option>
              <option value="bucket-list">Bucket List</option>
              <option value="roadmap">Roadmap</option>
            </select>
          )}
        </>
      )}

      {/* Person Properties */}
      {entity.type === 'person' && (
        <>
          {renderFieldRow(
            'Role/Title',
            <User className="w-3.5 h-3.5 text-orange-400" />,
            <input
              type="text"
              value={entity.metadata.role || ''}
              onChange={(e) => updateMetadata('role', e.target.value)}
              className="w-full bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
              placeholder="e.g. Professor of Systems"
            />
          )}
        </>
      )}

      {/* Source Properties */}
      {entity.type === 'source' && (
        <>
          {renderFieldRow(
            'Source URL',
            <Link className="w-3.5 h-3.5 text-emerald-400" />,
            <input
              type="text"
              value={entity.metadata.url || ''}
              onChange={(e) => updateMetadata('url', e.target.value)}
              className="w-full bg-zinc-950/60 border border-zinc-800/80 focus:border-violet-500/50 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none transition-colors"
              placeholder="e.g. https://website.com"
            />
          )}
          {renderFieldRow(
            'Source Type',
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />,
            <select
              value={entity.metadata.sourceType || 'book'}
              onChange={(e) => updateMetadata('sourceType', e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500/50"
            >
              <option value="book">Book/Collection</option>
              <option value="web">Website/Online</option>
              <option value="lecture">Lecture/Class</option>
              <option value="other">Other</option>
            </select>
          )}
        </>
      )}
    </div>
  );
};
