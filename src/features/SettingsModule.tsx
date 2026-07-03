'use client';

import React, { useState, useEffect } from 'react';
import { useEntities } from '../hooks/useEntity';
import { useServices } from '../services/ServiceProvider';
import { Database, Download, Upload, Trash2, ShieldAlert, CheckCircle, RefreshCw, FileText, Info } from 'lucide-react';
import { db } from '../lib/db';
import { seedDatabaseIfEmpty } from '../lib/seed';

export const SettingsModule: React.FC = () => {
  const { entities, loading } = useEntities();
  const { entityService } = useServices();
  const [dbStats, setDbStats] = useState<Record<string, number>>({});
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [processing, setProcessing] = useState(false);

  // Recalculate database statistics
  useEffect(() => {
    if (loading) return;
    const stats: Record<string, number> = {
      note: 0,
      journal: 0,
      quote: 0,
      reading: 0,
      project: 0,
      timeline: 0,
      vision: 0,
      person: 0,
      source: 0,
      attachment: 0
    };
    entities.forEach((e) => {
      if (stats[e.type] !== undefined) {
        stats[e.type]++;
      }
    });
    const handle = setTimeout(() => {
      setDbStats(stats);
    }, 0);
    return () => clearTimeout(handle);
  }, [entities, loading]);

  const triggerDownload = (content: string, filename: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 0);
  };

  // 1. Export entire database to a JSON snapshot
  const handleExportJSON = async () => {
    setProcessing(true);
    try {
      const allEntities = await db.entities.toArray();
      const allRelations = await db.relationships.toArray();
      
      const backupData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        entities: allEntities,
        relationships: allRelations
      };

      const jsonStr = JSON.stringify(backupData, null, 2);
      triggerDownload(jsonStr, `observatory-backup-${new Date().toISOString().split('T')[0]}.json`, 'application/json');
      setMessage({ text: 'Database exported to JSON successfully!', type: 'success' });
    } catch (e) {
      console.error(e);
      setMessage({ text: 'Failed to export database snapshot.', type: 'error' });
    } finally {
      setProcessing(false);
    }
  };

  // 2. Export all notes to a single consolidated Markdown file
  const handleExportMarkdown = async () => {
    setProcessing(true);
    try {
      const notes = entities.filter((e) => e.type === 'note');
      if (notes.length === 0) {
        setMessage({ text: 'No note observations found to export.', type: 'error' });
        return;
      }

      let doc = `# Observatory OS Notes Export\nExported on: ${new Date().toLocaleString()}\n\n---\n\n`;

      notes.forEach((note) => {
        doc += `## Note: ${note.title}\n`;
        if (note.metadata.path) {
          doc += `*Path: ${note.metadata.path}*\n`;
        }
        if (note.tags.length > 0) {
          doc += `*Tags: ${note.tags.map((t) => `#${t}`).join(' ')}*\n`;
        }
        doc += `*Last Updated: ${new Date(note.updatedAt).toLocaleString()}*\n\n`;
        doc += `${note.content}\n\n---\n\n`;
      });

      triggerDownload(doc, `observatory-notes-${new Date().toISOString().split('T')[0]}.md`, 'text/markdown');
      setMessage({ text: 'Notes exported to consolidated Markdown successfully!', type: 'success' });
    } catch (e) {
      console.error(e);
      setMessage({ text: 'Failed to compile Markdown export.', type: 'error' });
    } finally {
      setProcessing(false);
    }
  };

  // 3. Import JSON backup snapshot
  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setProcessing(true);
    setMessage(null);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const backupData = JSON.parse(reader.result as string);
        
        if (!backupData.entities || !backupData.relationships) {
          setMessage({ text: 'Invalid backup file structure. Missing entities or relations.', type: 'error' });
          return;
        }

        if (confirm('Importing will completely overwrite your current local database. Proceed?')) {
          // Clear current tables
          await db.entities.clear();
          await db.relationships.clear();

          // Bulk write imported elements
          await db.entities.bulkPut(backupData.entities);
          await db.relationships.bulkPut(backupData.relationships);

          // Re-initialize search index
          await entityService.initializeSearch();

          setMessage({ text: 'Database restored successfully from JSON backup!', type: 'success' });
        }
      } catch (err) {
        console.error(err);
        setMessage({ text: 'Failed to parse JSON backup file.', type: 'error' });
      } finally {
        setProcessing(false);
        // Reset input
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  // 4. Wipe Database and Seed default mock values
  const handleResetDatabase = async () => {
    if (confirm('Are you sure you want to WIPE the database? All custom observations, logs, and relationships will be permanently deleted.')) {
      setProcessing(true);
      setMessage(null);
      try {
        await db.entities.clear();
        await db.relationships.clear();
        
        // Re-seed mock data
        await seedDatabaseIfEmpty();
        
        // Re-initialize search index
        await entityService.initializeSearch();

        setMessage({ text: 'Database wiped and reset to seed defaults!', type: 'success' });
      } catch (e) {
        console.error(e);
        setMessage({ text: 'Failed to reset database.', type: 'error' });
      } finally {
        setProcessing(false);
      }
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-3xl mx-auto select-none">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <Database className="w-5 h-5 text-zinc-400" />
            <span>System Settings</span>
          </h1>
          <p className="text-xs text-zinc-500 font-mono mt-0.5">
            Manage local backups, export observations, or reset database.
          </p>
        </div>
      </div>

      {/* Message Banner */}
      {message && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-semibold ${
          message.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : 'bg-rose-500/10 border-rose-500/20 text-rose-450'
        }`}>
          <Info className="w-4 h-4 shrink-0" />
          <span>{message.text}</span>
        </div>
      )}

      {/* Section 1: Database Statistics */}
      <div className="bg-zinc-900/10 border border-zinc-900 rounded-2xl p-5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
          <Info className="w-4 h-4 text-violet-400" />
          <span>Local IndexedDB Status</span>
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {Object.entries(dbStats).map(([type, count]) => (
            <div key={type} className="p-3 bg-zinc-950/40 border border-zinc-900 rounded-xl flex flex-col items-center">
              <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider font-semibold">{type}s</span>
              <span className="text-lg font-bold text-zinc-300 mt-1">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Backup & Restore */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Export backups */}
        <div className="bg-zinc-900/10 border border-zinc-900 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Data Extraction</span>
          </h3>
          <p className="text-xs text-zinc-550 leading-relaxed">
            Extract your personal observatory data. Since the operating system is local-first, backups are stored on your device as raw files.
          </p>
          <div className="space-y-2 pt-2">
            <button
              onClick={handleExportJSON}
              disabled={processing}
              className="w-full flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700 text-zinc-300 font-semibold py-2 px-4 rounded-xl text-xs transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-zinc-500" />
              <span>Export JSON Database Snapshot</span>
            </button>
            <button
              onClick={handleExportMarkdown}
              disabled={processing}
              className="w-full flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700 text-zinc-300 font-semibold py-2 px-4 rounded-xl text-xs transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4 text-zinc-500" />
              <span>Export Consolidated Markdown (.md)</span>
            </button>
          </div>
        </div>

        {/* Import backups */}
        <div className="bg-zinc-900/10 border border-zinc-900 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
            <Upload className="w-4 h-4 text-blue-400" />
            <span>Data Restoring</span>
          </h3>
          <p className="text-xs text-zinc-550 leading-relaxed">
            Restore a previous JSON snapshot of your brain. This will completely overwrite all current notes, timelines, readings, and relationships.
          </p>
          <div className="pt-2">
            <label className="w-full flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700 text-zinc-300 font-semibold py-2 px-4 rounded-xl text-xs transition-colors cursor-pointer text-center">
              <Upload className="w-4 h-4 text-zinc-550" />
              <span>Upload & Restore JSON Backup</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
                disabled={processing}
              />
            </label>
          </div>
        </div>

      </div>

      {/* Section 3: Wipe & Factory Reset */}
      <div className="bg-rose-950/5 border border-rose-900/20 rounded-2xl p-5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4" />
          <span>Danger Zone</span>
        </h3>
        <p className="text-xs text-zinc-550 leading-relaxed">
          Wipe the database. This deletes all database entries. The application will reboot and seed initial guide configurations.
        </p>
        <button
          onClick={handleResetDatabase}
          disabled={processing}
          className="flex items-center gap-2 bg-rose-600/10 hover:bg-rose-600/15 border border-rose-500/20 hover:border-rose-500/30 text-rose-400 font-semibold py-2 px-4 rounded-xl text-xs transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4 shrink-0" />
          <span>Wipe & Reset Database defaults</span>
        </button>
      </div>

    </div>
  );
};
