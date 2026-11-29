import React from 'react';
import { ChevronsRight, MoreVertical, Pin, Clock, Plus, ShieldCheck, CheckCircle2 } from 'lucide-react';
import securityShield3D from '../assets/security-shield-3d.png';

export default function InfoDrawer({
  isOpen,
  onToggle,
  storageStats,
  selectedItem,
  onOpenActivity,
  onOpenFavorites,
  onAddTag
}) {
  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    const d = new Date(isoString);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (!isOpen) {
    return (
      <div className="hidden lg:flex flex-col items-center py-6 px-2.5 bg-white border-l border-slate-100">
        <button
          onClick={onToggle}
          className="p-2 text-slate-400 hover:text-[#4CAF4F] hover:bg-[#E8F5E9] rounded-lg transition-colors"
          title="Open Info Panel"
        >
          <ChevronsRight className="w-5 h-5 transform rotate-180" />
        </button>
      </div>
    );
  }

  const quota = storageStats?.quota || 1073741824; // 1 GB
  const docsSize = storageStats?.typeBreakdown?.Documents?.size || 0;
  const imagesSize = storageStats?.typeBreakdown?.Images?.size || 0;
  const docsPercent = quota > 0 ? Math.min(100, (docsSize / quota) * 100) : 0;
  const imagesPercent = quota > 0 ? Math.min(100, (imagesSize / quota) * 100) : 0;

  return (
    <aside className="w-80 flex-shrink-0 bg-white border-l border-slate-100 p-6 flex flex-col justify-between overflow-y-auto min-h-screen">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-[#263238]">Info</h2>
            <span className="w-2 h-2 rounded-full bg-[#4CAF4F]" />
          </div>
          <button
            onClick={onToggle}
            className="p-1.5 text-slate-400 hover:text-[#263238] hover:bg-[#F5F7FA] rounded-lg transition-colors"
            title="Collapse panel"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>

        {/* Nexcent Security Badge Widget */}
        <div className="mt-5 p-3.5 rounded-xl bg-[#E8F5E9] border border-[#C8E6C9] flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white shadow-2xs border border-[#C8E6C9] flex items-center justify-center p-1 flex-shrink-0">
            <img src={securityShield3D} alt="Security" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-[#263238]">Cloud Security</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#4CAF4F]" />
            </div>
            <p className="text-[11px] text-[#2E7D32] font-semibold mt-0.5">Row-Level Security Active</p>
          </div>
        </div>

        {/* Storage Breakdown Cards in Nexcent Style */}
        <div className="mt-5 space-y-3.5">
          {/* Documents Card */}
          <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between text-[#717171] text-xs font-bold uppercase tracking-wider">
              <span>Documents</span>
              <button className="text-slate-300 hover:text-slate-600">
                <MoreVertical className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-1 text-3xl font-extrabold text-[#263238] tracking-tight">
              {formatBytes(docsSize)}
            </div>
            {/* Nexcent Green Progress Bar */}
            <div className="mt-3 w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-[#4CAF4F] h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${docsPercent}%` }}
              />
            </div>
          </div>

          {/* Images Card */}
          <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between text-[#717171] text-xs font-bold uppercase tracking-wider">
              <span>Images</span>
              <button className="text-slate-300 hover:text-slate-600">
                <MoreVertical className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-1 text-3xl font-extrabold text-[#263238] tracking-tight">
              {formatBytes(imagesSize)}
            </div>
            {/* Blue Progress Bar */}
            <div className="mt-3 w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-blue-500 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${imagesPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Properties Section */}
        <div className="mt-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#717171]">Properties</h3>
          <div className="mt-2.5 space-y-2.5 text-sm bg-[#F5F7FA] p-4 rounded-xl border border-slate-200/60">
            <div className="flex justify-between items-center text-[#4D4D4D]">
              <span className="font-medium">File Size</span>
              <span className="font-bold text-[#263238]">
                {selectedItem ? formatBytes(selectedItem.file_size || selectedItem.total_size) : '—'}
              </span>
            </div>
            <div className="flex justify-between items-center text-[#4D4D4D]">
              <span className="font-medium">Date Created</span>
              <span className="font-bold text-[#263238]">
                {selectedItem?.created_at ? formatDate(selectedItem.created_at) : '—'}
              </span>
            </div>
            <div className="flex justify-between items-center text-[#4D4D4D]">
              <span className="font-medium">Last Modified</span>
              <span className="font-bold text-[#263238]">
                {selectedItem?.updated_at ? formatDate(selectedItem.updated_at) : '—'}
              </span>
            </div>
            {selectedItem?.category && (
              <div className="flex justify-between items-center text-[#4D4D4D] pt-1.5 border-t border-slate-200/50">
                <span className="font-medium">Category</span>
                <span className="font-bold text-[#4CAF4F] truncate max-w-[140px]">
                  {selectedItem.category}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Tags Section */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#717171]">Tags</h3>
            {selectedItem && onAddTag && (
              <button
                onClick={onAddTag}
                className="text-xs text-[#4CAF4F] hover:text-[#2E7D32] font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            )}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {(selectedItem?.tags && selectedItem.tags.length > 0) ? (
              selectedItem.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4CAF4F]" />
                  {tag}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#717171] font-medium italic">No tags assigned</span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Shortcuts */}
      <div className="pt-5 border-t border-slate-100 space-y-1.5">
        <button
          onClick={onOpenFavorites}
          className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-[#4D4D4D] hover:text-[#4CAF4F] hover:bg-[#F5F7FA] rounded-lg transition-colors text-left"
        >
          <Pin className="w-4 h-4 text-[#717171]" />
          <span>Pinned items</span>
        </button>

        <button
          onClick={onOpenActivity}
          className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-[#4D4D4D] hover:text-[#4CAF4F] hover:bg-[#F5F7FA] rounded-lg transition-colors text-left"
        >
          <Clock className="w-4 h-4 text-[#717171]" />
          <span>Activity Log</span>
        </button>
      </div>
    </aside>
  );
}
