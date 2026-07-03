'use client';

import React from 'react';
import { Calendar, Award, Star, Compass, Clock } from 'lucide-react';

export interface TimelineItem {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  category?: 'milestone' | 'goal' | 'achievement' | 'life-event' | string;
}

interface TimelineProps {
  items: TimelineItem[];
  onItemClick?: (id: string) => void;
  reverse?: boolean;
}

export const Timeline: React.FC<TimelineProps> = ({ items, onItemClick, reverse = true }) => {
  // Sort items by date
  const sorted = [...items].sort((a, b) => {
    const timeA = new Date(a.date).getTime() || 0;
    const timeB = new Date(b.date).getTime() || 0;
    return reverse ? timeB - timeA : timeA - timeB;
  });

  const getCategoryStyles = (cat?: string) => {
    switch (cat) {
      case 'milestone':
        return {
          dotBg: 'bg-sky-500',
          dotRing: 'ring-sky-500/20',
          badge: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
          icon: <Compass className="w-3 h-3" />
        };
      case 'achievement':
        return {
          dotBg: 'bg-amber-500',
          dotRing: 'ring-amber-500/20',
          badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
          icon: <Award className="w-3 h-3" />
        };
      case 'goal':
        return {
          dotBg: 'bg-violet-500',
          dotRing: 'ring-violet-500/20',
          badge: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
          icon: <Star className="w-3 h-3" />
        };
      case 'life-event':
        return {
          dotBg: 'bg-emerald-500',
          dotRing: 'ring-emerald-500/20',
          badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          icon: <Calendar className="w-3 h-3" />
        };
      default:
        return {
          dotBg: 'bg-zinc-500',
          dotRing: 'ring-zinc-500/20',
          badge: 'bg-zinc-800 text-zinc-400 border-zinc-700/50',
          icon: <Clock className="w-3 h-3" />
        };
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/10 text-center text-zinc-500 text-xs">
        No timeline events to display.
      </div>
    );
  }

  return (
    <div className="relative pl-6 sm:pl-8 border-l border-zinc-800/80 space-y-8 py-2">
      {sorted.map((item) => {
        const styles = getCategoryStyles(item.category);
        return (
          <div
            key={item.id}
            onClick={() => onItemClick?.(item.id)}
            className={`relative group ${onItemClick ? 'cursor-pointer' : ''}`}
          >
            {/* Timeline Dot Indicator */}
            <div
              className={`absolute -left-[31px] sm:-left-[39px] top-1.5 w-3.5 h-3.5 rounded-full ${styles.dotBg} ring-4 ${styles.dotRing} transition-transform duration-300 group-hover:scale-125 z-10`}
            />

            {/* Content Container */}
            <div className="bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-850 hover:border-zinc-800 rounded-xl p-4 transition-all duration-300 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-zinc-200 group-hover:text-zinc-50 transition-colors">
                    {item.title}
                  </h4>
                  {item.category && (
                    <span
                      className={`flex items-center gap-1 text-[9px] uppercase px-1.5 py-0.5 rounded border font-semibold tracking-wider ${styles.badge}`}
                    >
                      {styles.icon}
                      <span>{item.category}</span>
                    </span>
                  )}
                </div>
                
                {/* Date */}
                <span className="text-[10px] text-zinc-500 font-mono font-medium">{formatDate(item.date)}</span>
              </div>

              {/* Description */}
              {item.description && (
                <p className="text-xs text-zinc-400 group-hover:text-zinc-300 leading-relaxed transition-colors select-text">
                  {item.description}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
