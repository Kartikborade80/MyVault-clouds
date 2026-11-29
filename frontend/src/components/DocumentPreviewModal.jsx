import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2,
  Minimize2,
  FileText,
  File,
  Info,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { getDocumentPreviewUrl, getDocumentDownloadUrl } from '../supabaseClient';

export default function DocumentPreviewModal({
  document,
  onClose,
  onDownload
}) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const [textContent, setTextContent] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function loadPreview() {
      if (!document) return;
      setLoading(true);
      setError(null);
      try {
        const url = await getDocumentPreviewUrl(document.file_path);
        if (isMounted) {
          setPreviewUrl(url);

          // If text or markdown, fetch content
          if (['txt', 'csv', 'md', 'json'].includes(document.file_ext?.toLowerCase())) {
            try {
              const res = await fetch(url);
              const text = await res.text();
              if (isMounted) setTextContent(text);
            } catch (e) {
              console.error('Failed to load text preview', e);
            }
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Preview load error:', err);
          setError('Could not generate secure cloud preview URL. File might be restricted.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadPreview();
    return () => { isMounted = false; };
  }, [document]);

  if (!document) return null;

  const ext = (document.file_ext || '').toLowerCase();
  const isImage = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(ext);
  const isPdf = ext === 'pdf';
  const isText = ['txt', 'csv', 'md', 'json'].includes(ext);

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-4 md:p-6 animate-fade-in">
      {/* Modal Container */}
      <div className="w-full max-w-6xl h-[90vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-100">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-800 truncate max-w-md">
                {document.name}
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                {formatBytes(document.file_size)} • {document.category || 'General'}
              </p>
            </div>
          </div>

          {/* Center Actions for Images */}
          {isImage && (
            <div className="hidden sm:flex items-center gap-1 bg-white border border-slate-200 rounded-full p-1 shadow-2xs">
              <button
                onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold px-2 text-slate-600">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100 ml-1"
                title="Rotate 90deg"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowInfo(!showInfo)}
              className={`p-2 rounded-full transition-colors ${
                showInfo ? 'bg-blue-100 text-blue-600' : 'text-slate-500 hover:bg-slate-100'
              }`}
              title="File Info"
            >
              <Info className="w-4 h-4" />
            </button>

            <button
              onClick={() => onDownload(document)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors ml-1"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden relative bg-slate-100/60">
          {/* Main Viewer */}
          <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
            {loading ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-medium text-slate-500">Decrypting & Loading preview...</p>
              </div>
            ) : error ? (
              <div className="text-center p-6 bg-white rounded-2xl shadow-sm border border-slate-200 max-w-md">
                <File className="w-10 h-10 text-rose-500 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-800">Preview Unavailable</h4>
                <p className="text-xs text-slate-500 mt-1">{error}</p>
                <button
                  onClick={() => onDownload(document)}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700"
                >
                  Download File Instead
                </button>
              </div>
            ) : isImage && previewUrl ? (
              <div className="max-w-full max-h-full flex items-center justify-center p-2">
                <img
                  src={previewUrl}
                  alt={document.name}
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                    transition: 'transform 0.2s ease-out'
                  }}
                  className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-md"
                />
              </div>
            ) : isPdf && previewUrl ? (
              <iframe
                src={`${previewUrl}#toolbar=1&navpanes=0`}
                title={document.name}
                className="w-full h-full rounded-xl border border-slate-200 bg-white shadow-sm"
              />
            ) : isText && textContent ? (
              <div className="w-full h-full max-w-4xl bg-white p-6 rounded-2xl shadow-sm border border-slate-200 overflow-auto font-mono text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                {textContent}
              </div>
            ) : (
              <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-slate-200 max-w-md">
                <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <File className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-slate-800">{document.name}</h4>
                <p className="text-xs text-slate-500 mt-2">
                  Direct browser preview is not supported for <strong>.{ext.toUpperCase()}</strong> files.
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Your document is safely encrypted in cloud storage. Download to view in your device's desktop app.
                </p>
                <button
                  onClick={() => onDownload(document)}
                  className="mt-5 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-semibold inline-flex items-center gap-2 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Document</span>
                </button>
              </div>
            )}
          </div>

          {/* Right Info Slide-out Panel */}
          {showInfo && (
            <div className="w-72 bg-white border-l border-slate-200 p-5 overflow-y-auto flex-shrink-0 animate-slide-left">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
                Document Details
              </h4>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 block mb-0.5">File Name</span>
                  <p className="font-semibold text-slate-800 break-all">{document.name}</p>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Category</span>
                  <p className="font-semibold text-blue-600">{document.category || 'General'}</p>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">File Size</span>
                  <p className="font-semibold text-slate-800">{formatBytes(document.file_size)}</p>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">MIME Type</span>
                  <p className="font-mono text-[11px] text-slate-600">{document.mime_type}</p>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Uploaded At</span>
                  <p className="font-semibold text-slate-800">{new Date(document.created_at).toLocaleString()}</p>
                </div>

                {document.tags && document.tags.length > 0 && (
                  <div>
                    <span className="text-slate-400 block mb-1">Tags</span>
                    <div className="flex flex-wrap gap-1.5">
                      {document.tags.map((t, i) => (
                        <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[10px] font-medium">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-emerald-600 text-xs font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Protected by Supabase Cloud Storage</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
