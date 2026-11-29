import React from 'react';
import { MoreVertical } from 'lucide-react';

export default function FolderCard({
  folder,
  isActive,
  onClick,
  onMenuClick,
  previewNote
}) {
  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div
      onClick={onClick}
      className={`group relative cursor-pointer select-none rounded-2xl p-6 transition-all duration-300 ${
        isActive
          ? 'box-nexcent-active transform -translate-y-1 shadow-lg'
          : 'box-nexcent bg-white hover:border-slate-300'
      }`}
      style={{ minHeight: '215px' }}
    >
      {/* 3D Folder Tab Structure */}
      <div className="relative mb-6 flex items-start justify-between">
        <div className="relative">
          <div
            className={`w-24 h-6 rounded-t-xl transition-colors ${
              isActive ? 'bg-[#81C784]/70' : 'bg-[#E8F5E9] group-hover:bg-[#C8E6C9]'
            }`}
          />
          <div
            className={`-mt-1 w-32 h-8 rounded-xl transition-colors shadow-2xs ${
              isActive ? 'bg-[#81C784]/90' : 'bg-slate-100 group-hover:bg-slate-200'
            }`}
          />
        </div>

        {/* Peek-through Document Sheet */}
        {isActive && (
          <div className="absolute top-1 left-8 w-36 h-16 bg-white rounded-xl shadow-md p-3 transform -rotate-3 pointer-events-none transition-transform group-hover:rotate-0 border border-slate-100">
            <div className="w-14 h-1.5 bg-[#4CAF4F] rounded-full mb-1.5" />
            <div className="w-22 h-1 bg-slate-200 rounded mb-1" />
            <div className="w-16 h-1 bg-slate-200 rounded" />
            <p className="text-[11px] text-[#717171] font-bold mt-1.5 truncate">
              {previewNote || 'Encrypted Cloud Files'}
            </p>
          </div>
        )}

        {/* Action menu button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onMenuClick && onMenuClick(folder);
          }}
          className={`p-2 rounded-lg transition-all ${
            isActive
              ? 'text-white/80 hover:text-white hover:bg-white/20'
              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100 opacity-0 group-hover:opacity-100'
          }`}
          title="Folder actions"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      {/* Folder Details with Large, Readable Typography */}
      <div className="mt-8">
        <h3
          className={`text-xl font-extrabold tracking-tight transition-colors truncate ${
            isActive ? 'text-white' : 'text-[#263238]'
          }`}
        >
          {folder.name}
        </h3>

        <p
          className={`text-sm mt-1.5 font-semibold ${
            isActive ? 'text-emerald-100' : 'text-[#717171]'
          }`}
        >
          {folder.file_count || 0} {folder.file_count === 1 ? 'document' : 'documents'}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <span
            className={`text-sm font-bold px-3 py-1 rounded-lg ${
              isActive
                ? 'bg-white/20 text-white'
                : 'bg-[#F5F7FA] text-[#4D4D4D] border border-slate-200/80'
            }`}
          >
            {formatBytes(folder.total_size)}
          </span>
        </div>
      </div>
    </div>
  );
}
