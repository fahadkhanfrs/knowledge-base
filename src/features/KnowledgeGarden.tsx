'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useEffect, useRef } from 'react';
import { useEntities } from '../hooks/useEntity';
import { useNavigation } from '../components/layout/AppShell';
import { useServices } from '../services/ServiceProvider';
import { Compass, Network, Folder, Tag, Search, ArrowRight, Eye } from 'lucide-react';
import { BaseEntity, EntityType } from '../types/entity';
import { db } from '../lib/db';

interface GraphNode {
  id: string;
  title: string;
  type: EntityType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

interface GraphLink {
  sourceId: string;
  targetId: string;
}

export const KnowledgeGarden: React.FC = () => {
  const { navigate } = useNavigation();
  const { entityService } = useServices();
  const { entities, loading } = useEntities();
  
  const [activeTab, setActiveTab] = useState<'graph' | 'folders' | 'tags'>('graph');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Tag Explorer State
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  
  // Custom force-directed canvas variables
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  
  // Track dragging in ref
  const dragRef = useRef<{
    node: GraphNode | null;
    offsetX: number;
    offsetY: number;
  }>({ node: null, offsetX: 0, offsetY: 0 });

  const hoverRef = useRef<GraphNode | null>(null);

  // 1. Fetch relationships from Dexie to form graph links
  useEffect(() => {
    if (loading || entities.length === 0 || activeTab !== 'graph') return;

    const buildGraph = async () => {
      // Get all relations
      const allRelations = await db.relationships.toArray();
      
      // Filter relations that connect entities we actually have
      const entityIds = new Set(entities.map(e => e.id));
      const validLinks = allRelations
        .filter(r => entityIds.has(r.sourceId) && entityIds.has(r.targetId))
        .map(r => ({ sourceId: r.sourceId, targetId: r.targetId }));
      
      // Initialize nodes with random positions near center
      const centerX = 300;
      const centerY = 200;
      const initialNodes: GraphNode[] = entities.map(e => ({
        id: e.id,
        title: e.title,
        type: e.type,
        x: centerX + (Math.random() - 0.5) * 150,
        y: centerY + (Math.random() - 0.5) * 150,
        vx: 0,
        vy: 0,
        radius: e.type === 'project' ? 8 : 6
      }));

      setNodes(initialNodes);
      setLinks(validLinks);
    };

    buildGraph();
  }, [entities, loading, activeTab]);

  // 2. Physics Simulation Loop
  useEffect(() => {
    if (nodes.length === 0 || activeTab !== 'graph') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const k1 = 1.2; // attraction coefficient
    const k2 = 400; // repulsion coefficient
    const friction = 0.85;

    const runPhysics = () => {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // a. Calculate Repulsion (Coulomb-like force)
      for (let i = 0; i < nodes.length; i++) {
        const nodeA = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const nodeB = nodes[j];
          const dx = nodeB.x - nodeA.x;
          const dy = nodeB.y - nodeA.y;
          const distSq = dx * dx + dy * dy || 1;
          const dist = Math.sqrt(distSq);

          if (dist < 200) {
            const force = k2 / distSq;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            if (nodeA !== dragRef.current.node) {
              nodeA.vx -= fx;
              nodeA.vy -= fy;
            }
            if (nodeB !== dragRef.current.node) {
              nodeB.vx += fx;
              nodeB.vy += fy;
            }
          }
        }
      }

      // b. Calculate Attraction (Hooke-like force)
      links.forEach(link => {
        const nodeA = nodes.find(n => n.id === link.sourceId);
        const nodeB = nodes.find(n => n.id === link.targetId);
        if (!nodeA || !nodeB) return;

        const dx = nodeB.x - nodeA.x;
        const dy = nodeB.y - nodeA.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;

        // Pull together if far apart
        const force = (dist - 80) * 0.008 * k1;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        if (nodeA !== dragRef.current.node) {
          nodeA.vx += fx;
          nodeA.vy += fy;
        }
        if (nodeB !== dragRef.current.node) {
          nodeB.vx -= fx;
          nodeB.vy -= fy;
        }
      });

      // c. Center gravity force
      nodes.forEach(node => {
        if (node === dragRef.current.node) return;
        const dx = centerX - node.x;
        const dy = centerY - node.y;
        node.vx += dx * 0.002;
        node.vy += dy * 0.002;
      });

      // d. Apply velocity & friction
      nodes.forEach(node => {
        if (node === dragRef.current.node) return;
        node.x += node.vx;
        node.y += node.vy;
        node.vx *= friction;
        node.vy *= friction;

        // Keep inside boundaries
        node.x = Math.max(20, Math.min(canvas.width - 20, node.x));
        node.y = Math.max(20, Math.min(canvas.height - 20, node.y));
      });

      // e. RENDER FRAME
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Grid Overlay (Aesthetic backdrop)
      ctx.strokeStyle = 'rgba(39, 39, 42, 0.2)';
      ctx.lineWidth = 0.5;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw link edges
      ctx.lineWidth = 1;
      links.forEach(link => {
        const nodeA = nodes.find(n => n.id === link.sourceId);
        const nodeB = nodes.find(n => n.id === link.targetId);
        if (!nodeA || !nodeB) return;

        const isHoveredLink = hoverRef.current && 
          (hoverRef.current.id === nodeA.id || hoverRef.current.id === nodeB.id);

        ctx.strokeStyle = isHoveredLink ? '#8b5cf6' : 'rgba(63, 63, 70, 0.4)';
        ctx.lineWidth = isHoveredLink ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(nodeA.x, nodeA.y);
        ctx.lineTo(nodeB.x, nodeB.y);
        ctx.stroke();
      });

      // Draw node circles
      nodes.forEach(node => {
        const isHovered = hoverRef.current?.id === node.id;
        const isConnected = hoverRef.current && (
          hoverRef.current.id === node.id ||
          links.some(l => 
            (l.sourceId === hoverRef.current!.id && l.targetId === node.id) ||
            (l.targetId === hoverRef.current!.id && l.sourceId === node.id)
          )
        );

        // Core fill colors
        let fill = node.type === 'project' ? '#6366f1' : '#8b5cf6';
        if (hoverRef.current && !isConnected) {
          fill = 'rgba(63, 63, 70, 0.3)'; // Dim out unrelated nodes
        }

        // Draw shadow glow for hovered node
        if (isHovered) {
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#a78bfa';
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + (isHovered ? 2 : 0), 0, 2 * Math.PI);
        ctx.fillStyle = fill;
        ctx.fill();

        // Reset shadow
        ctx.shadowBlur = 0;

        // Draw border ring for project nodes
        if (node.type === 'project') {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Draw node title text
        if (isHovered || !hoverRef.current) {
          ctx.font = isHovered ? 'bold 10px monospace' : '9px monospace';
          ctx.fillStyle = isHovered ? '#ffffff' : '#71717a';
          ctx.textAlign = 'center';
          ctx.fillText(node.title, node.x, node.y - node.radius - (isHovered ? 6 : 4));
        }
      });

      animationFrameId = requestAnimationFrame(runPhysics);
    };

    runPhysics();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [nodes, links, activeTab]);

  // 3. Mouse Event Handlers for Canvas Dragging/Hovering
  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Scale mouse coordinates to match canvas coordinate system
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const mouse = getMousePos(e);
    // Find clicked node
    const clicked = nodes.find(
      n => Math.hypot(n.x - mouse.x, n.y - mouse.y) < n.radius + 6
    );

    if (clicked) {
      dragRef.current = {
        node: clicked,
        offsetX: mouse.x - clicked.x,
        offsetY: mouse.y - clicked.y
      };
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const mouse = getMousePos(e);
    
    if (dragRef.current.node) {
      // Update position of dragged node
      dragRef.current.node.x = mouse.x - dragRef.current.offsetX;
      dragRef.current.node.y = mouse.y - dragRef.current.offsetY;
      dragRef.current.node.vx = 0;
      dragRef.current.node.vy = 0;
    } else {
      // Find hovered node
      const hovered = nodes.find(
        n => Math.hypot(n.x - mouse.x, n.y - mouse.y) < n.radius + 6
      );
      hoverRef.current = hovered || null;
    }
  };

  const handleMouseUp = () => {
    dragRef.current = { node: null, offsetX: 0, offsetY: 0 };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const mouse = getMousePos(e);
    const clicked = nodes.find(
      n => Math.hypot(n.x - mouse.x, n.y - mouse.y) < n.radius + 6
    );

    if (clicked && !dragRef.current.node) {
      // Map entity type to correct navigation view
      const viewMap: Record<EntityType, string> = {
        note: 'notes',
        project: 'projects',
        journal: 'journal',
        quote: 'quotes',
        reading: 'library',
        timeline: 'timeline',
        vision: 'vision',
        attachment: 'notes',
        tag: 'notes',
        person: 'notes',
        source: 'notes'
      };
      navigate(viewMap[clicked.type] || 'notes', clicked.id);
    }
  };

  // 4. Virtual Folders logic (Notes starting with paths: e.g. "Drafts/Ideas")
  const getFoldersTree = () => {
    const root: Record<string, any> = {};
    
    entities.forEach(note => {
      // Only process notes for folders
      if (note.type !== 'note') return;

      const pathStr = note.metadata.path || 'Unsorted';
      const parts = pathStr.split('/');
      
      let current = root;
      parts.forEach((part: string, idx: number) => {
        if (!current[part]) {
          current[part] = { _files: [] };
        }
        if (idx === parts.length - 1) {
          current[part]._files.push(note);
        }
        current = current[part];
      });
    });
    return root;
  };

  const foldersTree = getFoldersTree();

  const renderFolderNode = (name: string, folder: any, depth = 0) => {
    const files: BaseEntity[] = folder._files || [];
    const subfolders = Object.keys(folder).filter(k => k !== '_files');

    return (
      <div key={name} style={{ paddingLeft: `${depth * 12}px` }} className="space-y-1">
        <div className="flex items-center gap-1.5 py-1 text-xs text-zinc-400 font-semibold uppercase tracking-wider font-mono">
          <Folder className="w-3.5 h-3.5 text-blue-400/80" />
          <span>{name}</span>
        </div>
        
        {/* Render files in folder */}
        <div className="space-y-1 pl-4 border-l border-zinc-900/40">
          {files.map(file => (
            <button
              key={file.id}
              onClick={() => navigate('notes', file.id)}
              className="w-full text-left py-1 text-xs text-zinc-300 hover:text-violet-400 truncate flex items-center gap-2 font-medium"
            >
              <span>📄</span>
              <span className="truncate">{file.title}</span>
            </button>
          ))}
          {subfolders.map(sub => renderFolderNode(sub, folder[sub], depth + 1))}
        </div>
      </div>
    );
  };

  // 5. Tag Explorer logic
  // Aggregate tags and count their frequencies
  const getTagsFrequency = () => {
    const frequencies: Record<string, number> = {};
    entities.forEach(e => {
      e.tags.forEach(tag => {
        frequencies[tag] = (frequencies[tag] || 0) + 1;
      });
    });
    return Object.entries(frequencies).sort((a, b) => b[1] - a[1]);
  };

  const tagFrequencies = getTagsFrequency();
  const notesWithSelectedTag = selectedTag 
    ? entities.filter(e => e.tags.includes(selectedTag))
    : [];

  return (
    <div className="p-6 md:p-8 space-y-6 select-none max-w-7xl mx-auto h-full flex flex-col min-h-0">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5 shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <span>Knowledge Garden</span>
          </h1>
          <p className="text-xs text-zinc-500 font-mono mt-0.5">
            Explore connections, virtual directories, and tags.
          </p>
        </div>

        {/* Tabs switcher */}
        <div className="flex items-center bg-zinc-900 rounded-lg p-0.5 border border-zinc-800/40">
          <button
            onClick={() => setActiveTab('graph')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'graph'
                ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>Connection Graph</span>
          </button>
          <button
            onClick={() => setActiveTab('folders')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'folders'
                ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>Virtual Directory</span>
          </button>
          <button
            onClick={() => setActiveTab('tags')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'tags'
                ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Tag Explorer</span>
          </button>
        </div>
      </div>

      {/* Main Workspace based on tabs */}
      <div className="flex-1 min-h-0 bg-zinc-900/10 border border-zinc-900 rounded-2xl overflow-hidden relative shadow-inner">
        
        {/* GRAPH TAB */}
        {activeTab === 'graph' && (
          <div className="w-full h-full flex flex-col min-h-[480px]">
            {loading ? (
              <div className="flex-1 flex items-center justify-center text-xs text-zinc-500 italic">
                Loading graph structure...
              </div>
            ) : (
              <div className="w-full h-full relative">
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={500}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onClick={handleCanvasClick}
                  className="w-full h-full bg-zinc-950/20 cursor-grab active:cursor-grabbing block"
                />
                
                {/* Visual Legend overlays */}
                <div className="absolute bottom-4 left-4 bg-zinc-900/80 border border-zinc-800 px-3 py-2 rounded-xl backdrop-blur-md text-[10px] text-zinc-500 font-mono space-y-1.5 select-none">
                  <div className="font-bold text-zinc-400 uppercase tracking-wider text-[9px] border-b border-zinc-850 pb-1 mb-1">Legend</div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-violet-500 shrink-0" />
                    <span>Knowledge Note</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 border border-white shrink-0" />
                    <span>Active Project</span>
                  </div>
                  <div className="text-[9px] text-zinc-650 border-t border-zinc-850 pt-1 mt-1 font-semibold">
                    * Drag to shift, Click to explore details
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* FOLDERS TAB */}
        {activeTab === 'folders' && (
          <div className="w-full h-full overflow-y-auto p-6 md:p-8 space-y-4 max-w-xl">
            {Object.keys(foldersTree).length === 0 ? (
              <div className="text-xs text-zinc-500 italic select-none">No folder directories parsed. Add folder paths to notes.</div>
            ) : (
              Object.keys(foldersTree).map(key => renderFolderNode(key, foldersTree[key]))
            )}
          </div>
        )}

        {/* TAGS TAB */}
        {activeTab === 'tags' && (
          <div className="w-full h-full flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-900/60 min-h-[480px]">
            {/* Left list of tags */}
            <div className="w-full md:w-64 p-5 overflow-y-auto shrink-0 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-mono mb-2">Tag Database</h3>
              {tagFrequencies.length === 0 ? (
                <div className="text-xs text-zinc-500 italic select-none">No tags aggregated.</div>
              ) : (
                <div className="space-y-1">
                  {tagFrequencies.map(([tag, count]) => {
                    const active = selectedTag === tag;
                    return (
                      <button
                        key={tag}
                        onClick={() => setSelectedTag(active ? null : tag)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                          active
                            ? 'bg-zinc-850 text-zinc-50 border border-zinc-800'
                            : 'text-zinc-450 hover:bg-zinc-900/40 hover:text-zinc-200'
                        }`}
                      >
                        <span>#{tag}</span>
                        <span className="text-[10px] font-mono font-bold bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-850 text-zinc-500">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right details of notes matching selected tag */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {selectedTag ? (
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 font-mono">
                    <Tag className="w-3.5 h-3.5 text-teal-400" />
                    <span>Entities tagged with #{selectedTag} ({notesWithSelectedTag.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {notesWithSelectedTag.map(e => (
                      <div
                        key={e.id}
                        onClick={() => {
                          const viewMap: Record<EntityType, string> = {
                            note: 'notes',
                            project: 'projects',
                            journal: 'journal',
                            quote: 'quotes',
                            reading: 'library',
                            timeline: 'timeline',
                            vision: 'vision',
                            attachment: 'notes',
                            tag: 'notes',
                            person: 'notes',
                            source: 'notes'
                          };
                          navigate(viewMap[e.type] || 'notes', e.id);
                        }}
                        className="p-4 bg-zinc-950/20 border border-zinc-850 hover:border-zinc-800 rounded-xl cursor-pointer hover:bg-zinc-950/40 transition-all flex flex-col justify-between h-32"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-350">
                            <span>📄</span>
                            <span className="truncate">{e.title}</span>
                          </div>
                          <p className="text-[10px] text-zinc-500 line-clamp-2 leading-relaxed">
                            {e.content.replace(/[#*`_\[\]]/g, '').trim()}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-[9px] text-zinc-600 font-mono pt-2 border-t border-zinc-900/40 mt-auto">
                          <span className="uppercase">{e.type}</span>
                          <span>{new Date(e.updatedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="w-10 h-10 rounded-lg border border-zinc-850 bg-zinc-900/20 flex items-center justify-center text-zinc-600 mb-3 shadow-inner">
                    <Tag className="w-4 h-4 text-teal-400/80" />
                  </div>
                  <h4 className="text-xs font-semibold text-zinc-400">Tag Explorer Details</h4>
                  <p className="text-[11px] text-zinc-650 max-w-xs leading-normal">
                    Select a tag from the left database explorer to filter and review matching brain assets.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
