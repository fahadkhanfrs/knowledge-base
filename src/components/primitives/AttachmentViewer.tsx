'use client';

import React, { useState } from 'react';
import { useRelations } from '../../hooks/useRelations';
import { useEntityActions, useEntities } from '../../hooks/useEntity';
import { Paperclip, FileImage, FileText, Download, Trash2, Plus, Eye, HelpCircle } from 'lucide-react';
import { BaseEntity, AttachmentMetadata } from '../../types/entity';
import { useServices } from '../../services/ServiceProvider';

interface AttachmentViewerProps {
  entityId: string;
}

export const AttachmentViewer: React.FC<AttachmentViewerProps> = ({ entityId }) => {
  const { outgoing, addRelation, removeRelation } = useRelations(entityId);
  const { createEntity } = useEntityActions();
  const { entityService } = useServices();
  const [uploading, setUploading] = useState(false);

  // Filter outgoing relations to find linked attachments
  const attachments = outgoing.filter((r) => r.relation.type === 'has-attachment');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Convert file to Data URL
        const dataUrl = await fileToDataUrl(file);
        
        // 1. Create the attachment entity
        const metadata: AttachmentMetadata = {
          mimeType: file.type,
          size: file.size,
          url: dataUrl
        };
        
        const attachEntity = await createEntity(
          'attachment',
          file.name,
          `Local file attachment for entity ${entityId}.`,
          metadata,
          ['attachment']
        );
        
        // 2. Relate the parent entity to this attachment
        await addRelation(attachEntity.id, 'has-attachment');
      }
    } catch (err) {
      console.error('File upload failed:', err);
    } finally {
      setUploading(false);
      // Reset input value
      e.target.value = '';
    }
  };

  const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  const handleDeleteAttachment = async (attachId: string) => {
    // 1. Remove the relation
    await removeRelation(attachId);
    // 2. Delete the actual attachment entity
    await entityService.deleteEntity(attachId);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <FileImage className="w-5 h-5 text-teal-400" />;
    }
    return <FileText className="w-5 h-5 text-blue-400" />;
  };

  return (
    <div className="space-y-4 bg-zinc-900/20 rounded-xl p-4 border border-zinc-800/40">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
        <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
          <Paperclip className="w-4 h-4 text-emerald-400" />
          <span>Attachments</span>
        </h3>
        
        {/* Upload Button */}
        <label className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 px-2 py-1 rounded-md transition-colors cursor-pointer">
          <Plus className="w-3.5 h-3.5" />
          <span>Add File</span>
          <input
            type="file"
            multiple
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {attachments.length === 0 ? (
        <div className="text-xs text-zinc-600 italic select-none">No files attached to this entity.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {attachments.map(({ entity: e }) => {
            const meta = e.metadata as AttachmentMetadata;
            const isImage = meta.mimeType?.startsWith('image/');

            return (
              <div
                key={e.id}
                className="group relative flex flex-col bg-zinc-950/40 border border-zinc-850 hover:border-zinc-800 p-2.5 rounded-lg transition-all duration-200"
              >
                {/* Preview Thumbnail for Images */}
                {isImage && meta.url ? (
                  <div className="w-full h-24 rounded bg-zinc-900 overflow-hidden mb-2 relative border border-zinc-800/50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={meta.url}
                      alt={e.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <a
                        href={meta.url}
                        download={e.title}
                        className="p-1 rounded bg-zinc-800 text-zinc-200 hover:text-white"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-24 rounded bg-zinc-900 border border-zinc-800/50 flex items-center justify-center mb-2">
                    {getFileIcon(meta.mimeType || '')}
                  </div>
                )}

                {/* Name & Details */}
                <div className="flex flex-col min-w-0 pr-6">
                  <span className="text-xs font-semibold text-zinc-300 truncate" title={e.title}>
                    {e.title}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {formatSize(meta.size || 0)}
                  </span>
                </div>

                {/* Trash Button */}
                <button
                  onClick={() => handleDeleteAttachment(e.id)}
                  className="absolute bottom-2 right-2 text-zinc-600 hover:text-rose-400 p-1 rounded hover:bg-zinc-900/60 transition-colors"
                  title="Remove attachment"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
