'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useEffect, useRef } from 'react';
import { useEntities, useEntity, useEntityActions } from '../hooks/useEntity';
import { MarkdownEditor } from '../components/primitives/MarkdownEditor';
import { PropertyEditor } from '../components/primitives/PropertyEditor';
import { RelationViewer } from '../components/primitives/RelationViewer';
import { AttachmentViewer } from '../components/primitives/AttachmentViewer';
import { Target, Plus, Trash2, Search, CheckSquare, FileText, ClipboardList, Settings, Calendar } from 'lucide-react';
import { BaseEntity, ProjectMetadata, ProjectTask } from '../types/entity';
import { generateUUID } from '../utils/uuid';

interface ProjectsProps {
  initialEntityId?: string;
}

export const ProjectsModule: React.FC<ProjectsProps> = ({ initialEntityId }) => {
  const { entities, loading } = useEntities({ type: 'project' });
  const { createEntity } = useEntityActions();

  const [selectedId, setSelectedId] = useState<string | undefined>(initialEntityId);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'notes' | 'tasks'>('tasks');
  const [showRightPanels, setShowRightPanels] = useState(true);

  useEffect(() => {
    if (initialEntityId) {
      const handle = setTimeout(() => {
        setSelectedId(initialEntityId);
      }, 0);
      return () => clearTimeout(handle);
    }
  }, [initialEntityId]);

  const { entity, save: saveDbEntity, remove: deleteDbEntity, saving } = useEntity(selectedId);

  // States
  const [content, setContent] = useState('');
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => {
      if (entity) {
        setContent(entity.content);
        setTasks(entity.metadata.tasks || []);
      } else {
        setContent('');
        setTasks([]);
      }
    }, 0);
    return () => clearTimeout(handle);
  }, [entity, selectedId]);

  // Debounced auto-save for content notes
  const triggerAutoSave = (newContent: string, newTasks: ProjectTask[]) => {
    if (!entity) return;
    setIsTyping(true);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Auto-calculate progress based on completed tasks if there are tasks
    let progress = entity.metadata.progress || 0;
    if (newTasks.length > 0) {
      const completed = newTasks.filter(t => t.completed).length;
      progress = Math.round((completed / newTasks.length) * 100);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      await saveDbEntity({
        ...entity,
        content: newContent,
        metadata: {
          ...entity.metadata,
          tasks: newTasks,
          progress
        },
        updatedAt: Date.now()
      });
      setIsTyping(false);
    }, 1000);
  };

  const handleContentChange = (val: string) => {
    setContent(val);
    triggerAutoSave(val, tasks);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const newTask: ProjectTask = {
      id: generateUUID(),
      text: newTaskText.trim(),
      completed: false
    };

    const updated = [...tasks, newTask];
    setTasks(updated);
    setNewTaskText('');
    triggerAutoSave(content, updated);
  };

  const handleToggleTask = (taskId: string) => {
    const updated = tasks.map(t => {
      if (t.id === taskId) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });
    setTasks(updated);
    triggerAutoSave(content, updated);
  };

  const handleDeleteTask = (taskId: string) => {
    const updated = tasks.filter(t => t.id !== taskId);
    setTasks(updated);
    triggerAutoSave(content, updated);
  };

  const handleCreateProject = async () => {
    const newProj = await createEntity(
      'project',
      'New Project Plan',
      '# Project Canvas\n\nOutline milestones, architecture descriptions, and targets here...',
      { progress: 0, tasks: [], startDate: '', endDate: '' },
      ['project']
    );
    setSelectedId(newProj.id);
  };

  const handleDeleteProject = async () => {
    if (!selectedId) return;
    if (confirm('Delete this project workspace? This will cascade delete linked tasks and relationships.')) {
      await deleteDbEntity();
      setSelectedId(undefined);
    }
  };

  const handlePropertyChange = (updatedEntity: BaseEntity) => {
    triggerAutoSave(content, tasks);
    saveDbEntity(updatedEntity);
  };

  // Filter projects list
  const filteredProjects = entities.filter(
    p => p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
         p.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-full w-full bg-zinc-950 overflow-hidden relative select-none">
      
      {/* 1. Left List Panel */}
      <div className="w-68 border-r border-zinc-900 flex flex-col h-full bg-zinc-950/20 shrink-0">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-900/60 flex items-center justify-between shrink-0">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Projects</h2>
          <button
            onClick={handleCreateProject}
            className="p-1 rounded hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 transition-colors"
            title="Create Project"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-zinc-900/40 shrink-0">
          <div className="flex items-center gap-2 px-2.5 py-1.5 bg-zinc-900/50 border border-zinc-850 focus-within:border-zinc-800 rounded-lg text-xs text-zinc-500">
            <Search className="w-3.5 h-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects..."
              className="bg-transparent border-none outline-none p-0 text-zinc-200 focus:ring-0 placeholder-zinc-650 w-full"
            />
          </div>
        </div>

        {/* Projects List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
          {loading ? (
            <div className="text-center text-xs text-zinc-600 italic py-4">Loading projects...</div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center text-[11px] text-zinc-650 italic py-4">No projects logged.</div>
          ) : (
            filteredProjects.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={`w-full text-left p-3 border rounded-xl transition-all flex flex-col gap-2 ${
                  selectedId === p.id
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
                    : 'bg-zinc-900/10 border-zinc-850 hover:border-zinc-800 text-zinc-400 hover:text-zinc-350'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold w-full truncate">
                  <span className="truncate max-w-[80%]">{p.title}</span>
                  <span className="text-[10px] text-zinc-550 font-mono shrink-0">{p.metadata.progress || 0}%</span>
                </div>
                
                {/* Progress bar strip */}
                <div className="w-full h-1 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900/30">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                    style={{ width: `${p.metadata.progress || 0}%` }}
                  />
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* 2. Right Workspace */}
      <div className="flex-1 flex overflow-hidden min-w-0">
        {entity ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Editor column */}
            <div className="flex-1 flex flex-col p-6 overflow-hidden min-w-0">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-900/60 mb-4 shrink-0 gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Target className="w-5 h-5 text-indigo-400 shrink-0" />
                  <h3 className="text-sm font-semibold text-zinc-200 truncate">{entity.title}</h3>
                  <span className="text-[10px] text-zinc-500 font-mono bg-zinc-900 border border-zinc-850 px-2 py-0.5 rounded shrink-0">
                    Progress: {entity.metadata.progress || 0}%
                  </span>
                </div>

                <div className="flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity">
                  <button
                    onClick={handleDeleteProject}
                    className="p-1.5 rounded hover:bg-zinc-900 text-zinc-400 hover:text-rose-450 transition-colors"
                    title="Delete Project Plan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="w-px h-5 bg-zinc-900 mx-1" />
                  <button
                    onClick={() => setShowRightPanels(!showRightPanels)}
                    className={`p-1.5 rounded hover:bg-zinc-900 transition-colors ${
                      showRightPanels ? 'text-violet-400' : 'text-zinc-400'
                    }`}
                    title="Toggle Inspector Panels"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tabs for Project Tasks vs Notes */}
              <div className="flex items-center border-b border-zinc-900/60 pb-3 mb-4 shrink-0 gap-2">
                <button
                  onClick={() => setActiveTab('tasks')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'tasks'
                      ? 'bg-zinc-900 text-zinc-100'
                      : 'text-zinc-455 hover:text-zinc-200 hover:bg-zinc-900/30'
                  }`}
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>Tasks Checklist</span>
                </button>
                <button
                  onClick={() => setActiveTab('notes')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'notes'
                      ? 'bg-zinc-900 text-zinc-100'
                      : 'text-zinc-455 hover:text-zinc-200 hover:bg-zinc-900/30'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Canvas Notes</span>
                </button>
              </div>

              {/* Tab Workspace content */}
              <div className="flex-1 min-h-0">
                {activeTab === 'notes' ? (
                  <div className="h-full flex flex-col space-y-4">
                    <div className="flex items-center justify-between text-xs text-zinc-550 shrink-0">
                      <span>Project Notes Canvas</span>
                      {isTyping && <span className="text-[10px] text-zinc-500 animate-pulse italic">Autosaving...</span>}
                    </div>
                    <div className="flex-1 min-h-0">
                      <MarkdownEditor
                        value={content}
                        onChange={handleContentChange}
                        saving={saving || isTyping}
                      />
                    </div>
                  </div>
                ) : (
                  /* TASK LIST WORKSPACE */
                  <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1 scrollbar-thin">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Project Backlog</h4>
                    
                    {/* Add Task Input Form */}
                    <form onSubmit={handleAddTask} className="flex gap-2 shrink-0">
                      <input
                        type="text"
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        placeholder="Add new project milestone or task item..."
                        className="flex-1 bg-zinc-900 border border-zinc-850 hover:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-200 focus:border-violet-500/50 outline-none placeholder-zinc-650"
                      />
                      <button
                        type="submit"
                        disabled={!newTaskText.trim()}
                        className="bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 font-semibold px-4 py-2 rounded-xl text-xs transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add</span>
                      </button>
                    </form>

                    {/* Tasks List */}
                    <div className="space-y-1.5 pt-2">
                      {tasks.length === 0 ? (
                        <div className="text-xs text-zinc-550 italic py-6 text-center border border-zinc-900 rounded-xl bg-zinc-900/5 select-none">
                          No tasks allocated to this project workspace.
                        </div>
                      ) : (
                        tasks.map((task) => (
                          <div
                            key={task.id}
                            className="group flex items-center justify-between p-3 border border-zinc-900 bg-zinc-950/20 rounded-xl hover:border-zinc-850 hover:bg-zinc-950/40 transition-all text-xs"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <input
                                type="checkbox"
                                checked={task.completed}
                                onChange={() => handleToggleTask(task.id)}
                                className="w-4 h-4 rounded border-zinc-700 bg-zinc-950 text-indigo-500 focus:ring-indigo-500/30 cursor-pointer"
                              />
                              <span className={`text-zinc-250 truncate leading-normal ${task.completed ? 'line-through text-zinc-550' : ''}`}>
                                {task.text}
                              </span>
                            </div>
                            <button
                              onClick={() => handleDeleteTask(task.id)}
                              className="text-zinc-600 hover:text-rose-450 opacity-0 group-hover:opacity-100 transition-opacity p-0.5"
                              title="Delete task item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Collapsible right-hand inspector */}
            {showRightPanels && (
              <div className="w-72 border-l border-zinc-900 flex flex-col h-full bg-zinc-950/20 overflow-y-auto p-4 space-y-6 shrink-0 scrollbar-thin">
                <PropertyEditor
                  entity={{ ...entity, content, metadata: { ...entity.metadata, tasks } }}
                  onChange={handlePropertyChange}
                />
                <RelationViewer
                  entityId={entity.id}
                  onNavigate={(id) => setSelectedId(id)}
                />
                <AttachmentViewer
                  entityId={entity.id}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-zinc-950/20">
            <div className="w-12 h-12 rounded-xl border border-zinc-800 bg-zinc-900/10 flex items-center justify-center text-zinc-650 mb-3 shadow-inner">
              <Target className="w-5 h-5 text-indigo-400" />
            </div>
            <h4 className="text-sm font-semibold text-zinc-400 mb-1">Project Planning Board</h4>
            <p className="text-xs text-zinc-650 max-w-xs mb-4">
              Select an active project outline from the sidebar, or click below to launch a new project planner.
            </p>
            <button
              onClick={handleCreateProject}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-zinc-900 hover:bg-zinc-850 text-zinc-350 rounded-lg border border-zinc-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Project</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
