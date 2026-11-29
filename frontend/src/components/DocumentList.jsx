import React from 'react';
import {
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Archive,
  File,
  Star,
  Download,
  Share2,
  Trash2,
  RotateCcw,
  Eye,
  CheckCircle2
} from 'lucide-react';
import vaultIcon3D from '../assets/vault-3d-icon.png';

export default function DocumentList({
  documents = [],
  viewMode = 'grid',
  onSelectDocument,
  selectedDocumentId,
  onPreview,
  onDownload,
  onShare,
  onToggleFavorite,
  onTrash,
  onRestore,
  onPermanentDelete,
  isRecycleBin = false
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

  // Nexcent Icon Box: Soft rounded tinted container with centered icon
  const getFileIconBox = (ext) => {
    const e = (ext || '').toLowerCase();
    if (['pdf'].includes(e)) {
      return (
        <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 shadow-2xs group-hover:scale-105 transition-transform flex-shrink-0">
          <FileText className="w-5 h-5 stroke-[2.2]" />
        </div>
      );
    } else if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(e)) {
      return (
        <div className="w-11 h-11 rounded-xl bg-[#E8F5E9] border border-[#C8E6C9] flex items-center justify-center text-[#4CAF4F] shadow-2xs group-hover:scale-105 transition-transform flex-shrink-0">
          <ImageIcon className="w-5 h-5 stroke-[2.2]" />
        </div>
      );
    } else if (['xls', 'xlsx', 'csv'].includes(e)) {
      return (
        <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-2xs group-hover:scale-105 transition-transform flex-shrink-0">
          <FileSpreadsheet className="w-5 h-5 stroke-[2.2]" />
        </div>
      );
    } else if (['doc', 'docx', 'txt', 'rtf', 'md'].includes(e)) {
      return (
        <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-2xs group-hover:scale-105 transition-transform flex-shrink-0">
          <FileText className="w-5 h-5 stroke-[2.2]" />
        </div>
      );
    } else if (['zip', 'rar', 'tar', 'gz', '7z'].includes(e)) {
      return (
        <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shadow-2xs group-hover:scale-105 transition-transform flex-shrink-0">
          <Archive className="w-5 h-5 stroke-[2.2]" />
        </div>
      );
    }
    return (
      <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 shadow-2xs group-hover:scale-105 transition-transform flex-shrink-0">
        <File className="w-5 h-5 stroke-[2.2]" />
      </div>
    );
  };

  if (documents.length === 0) {
    return (
      <div className="py-16 text-center box-nexcent p-8 bg-white">
        <div className="w-16 h-16 mx-auto mb-3.5 rounded-2xl bg-[#E8F5E9] border border-[#C8E6C9] flex items-center justify-center p-2.5">
          <img src={vaultIcon3D} alt="Locker" className="w-full h-full object-contain" />
        </div>
        <h3 className="text-base font-bold text-[#263238] tracking-tight">No documents in this view</h3>
        <p className="text-xs text-[#717171] mt-1 font-medium max-w-sm mx-auto">
          {isRecycleBin ? 'Your recycle bin is clean.' : 'Upload your personal IDs, certificates, tax forms, or contracts to keep them safely locked.'}
        </p>
      </div>
    );
  }

  // List View
  if (viewMode === 'list') {
    return (
      <div className="box-nexcent overflow-hidden bg-white">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-[#F5F7FA] text-[#717171] font-bold uppercase tracking-wider text-xs">
              <th className="py-4 px-6">Document</th>
              <th className="py-4 px-4 hidden sm:table-cell">Category</th>
              <th className="py-4 px-4 hidden md:table-cell">File Size</th>
              <th className="py-4 px-4 hidden lg:table-cell">Date Added</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {documents.map((doc) => {
              const isSelected = selectedDocumentId === doc.id;
              return (
                <tr
                  key={doc.id}
                  onClick={() => onSelectDocument && onSelectDocument(doc)}
                  className={`hover:bg-[#F5F7FA] transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#E8F5E9]/50' : ''
                  }`}
                >
                  <td className="py-4 px-6 flex items-center gap-3.5">
                    {getFileIconBox(doc.file_ext)}
                    <div className="min-w-0">
                      <p className="font-bold text-base text-[#263238] truncate max-w-sm">{doc.name}</p>
                      <span className="text-xs text-[#717171] font-bold uppercase">{doc.file_ext}</span>
                    </div>
                  </td>

                  <td className="py-4 px-4 hidden sm:table-cell">
                    <span className="px-3 py-1 rounded-full bg-[#F5F7FA] text-[#4D4D4D] text-xs font-bold border border-slate-200">
                      {doc.category || 'General'}
                    </span>
                  </td>

                  <td className="py-4 px-4 hidden md:table-cell text-[#263238] text-sm font-bold">
                    {formatBytes(doc.file_size)}
                  </td>

                  <td className="py-4 px-4 hidden lg:table-cell text-[#717171] text-sm font-medium">
                    {formatDate(doc.created_at)}
                  </td>

                  <td className="py-3.5 px-6 text-right">
                    <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                      {!isRecycleBin ? (
                        <>
                          <button
                            onClick={() => onPreview(doc)}
                            className="p-1.5 text-slate-400 hover:text-[#4CAF4F] hover:bg-[#E8F5E9] rounded-lg transition-colors"
                            title="Preview Document"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDownload(doc)}
                            className="p-1.5 text-slate-400 hover:text-[#4CAF4F] hover:bg-[#E8F5E9] rounded-lg transition-colors"
                            title="Download Original"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onShare(doc)}
                            className="p-1.5 text-slate-400 hover:text-[#4CAF4F] hover:bg-[#E8F5E9] rounded-lg transition-colors"
                            title="Share Document"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onToggleFavorite(doc)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              doc.is_favorite ? 'text-amber-400 bg-amber-50' : 'text-slate-400 hover:text-amber-500 hover:bg-amber-50'
                            }`}
                            title="Favorite"
                          >
                            <Star className={`w-4 h-4 ${doc.is_favorite ? 'fill-amber-400' : ''}`} />
                          </button>
                          <button
                            onClick={() => onTrash(doc)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Move to Recycle Bin"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => onRestore(doc)}
                            className="px-3 py-1 text-[#2E7D32] hover:bg-[#E8F5E9] rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                            title="Restore Document"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Restore</span>
                          </button>
                          <button
                            onClick={() => onPermanentDelete(doc)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Permanently Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  // Nexcent Clean Card Grid View
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
      {documents.map((doc) => {
        const isSelected = selectedDocumentId === doc.id;
        return (
          <div
            key={doc.id}
            onClick={() => onSelectDocument && onSelectDocument(doc)}
            className={`group relative rounded-2xl p-5 transition-all duration-300 cursor-pointer bg-white ${
              isSelected
                ? 'border-2 border-[#4CAF4F] shadow-md ring-2 ring-[#4CAF4F]/20 transform -translate-y-1'
                : 'box-nexcent hover:border-slate-300'
            }`}
          >
            {/* Top row: Format icon & Favorite */}
            <div className="flex items-center justify-between mb-3.5">
              {getFileIconBox(doc.file_ext)}

              {!isRecycleBin ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(doc);
                  }}
                  className={`p-1.5 rounded-lg transition-colors ${
                    doc.is_favorite
                      ? 'text-amber-400 bg-amber-50'
                      : 'text-slate-300 hover:text-amber-400 hover:bg-slate-50'
                  }`}
                  title="Favorite"
                >
                  <Star className={`w-4 h-4 ${doc.is_favorite ? 'fill-amber-400' : ''}`} />
                </button>
              ) : null}
            </div>

            {/* Document Details with Nexcent Typography */}
            <div>
              <h4 className="text-base font-bold text-[#263238] truncate tracking-tight" title={doc.name}>
                {doc.name}
              </h4>
              <span className="inline-block px-3 py-1 mt-1.5 rounded-md bg-[#F5F7FA] text-[#717171] text-xs font-bold border border-slate-200/60">
                {doc.category || 'General'}
              </span>
            </div>

            {/* Size & Date */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-[#717171] font-semibold">
              <span className="text-[#263238] font-bold text-sm">{formatBytes(doc.file_size)}</span>
              <span>{formatDate(doc.created_at)}</span>
            </div>

            {/* Action Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-3.5 flex items-center justify-between pt-2.5 border-t border-slate-100"
            >
              {!isRecycleBin ? (
                <>
                  <button
                    onClick={() => onPreview(doc)}
                    className="px-2.5 py-1 text-[#4CAF4F] hover:text-[#2E7D32] hover:bg-[#E8F5E9] rounded-lg transition-colors text-xs flex items-center gap-1 font-bold"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onDownload(doc)}
                      className="p-1.5 text-slate-400 hover:text-[#4CAF4F] hover:bg-[#E8F5E9] rounded-lg transition-colors"
                      title="Download"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onShare(doc)}
                      className="p-1.5 text-slate-400 hover:text-[#4CAF4F] hover:bg-[#E8F5E9] rounded-lg transition-colors"
                      title="Share"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onTrash(doc)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Trash"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="w-full flex items-center justify-between">
                  <button
                    onClick={() => onRestore(doc)}
                    className="px-3 py-1 text-[#2E7D32] hover:bg-[#E8F5E9] rounded-lg transition-colors text-xs font-bold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore</span>
                  </button>
                  <button
                    onClick={() => onPermanentDelete(doc)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete permanently"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
