import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  File,
  CheckCircle2,
  AlertCircle,
  Folder,
  Tag,
  AlignLeft,
  Sparkles,
  ShieldCheck,
  LogIn
} from 'lucide-react';
import { uploadDocumentFile, quickDemoLogin } from '../supabaseClient';
import cloudStorage3D from '../assets/cloud-storage-3d.png';

export default function UploadModal({
  isOpen,
  onClose,
  folders = [],
  categories = [],
  currentFolderId = null,
  user,
  onUploadSuccess,
  onRequireAuth
}) {
  const [files, setFiles] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(currentFolderId || 'root');
  const [selectedCategory, setSelectedCategory] = useState('Personal Documents');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
      setError(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      setFiles(Array.from(e.dataTransfer.files));
      setError(null);
    }
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setError('Please choose at least one document to upload.');
      return;
    }

    setUploading(true);
    setError(null);
    setUploadProgress(15);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const total = files.length;
      for (let i = 0; i < total; i++) {
        const file = files[i];
        await uploadDocumentFile({
          file,
          folderId: selectedFolder === 'root' ? null : selectedFolder,
          category: selectedCategory,
          description,
          tags
        });
        setUploadProgress(Math.round(((i + 1) / total) * 100));
      }

      onUploadSuccess && onUploadSuccess();
      onClose();
    } catch (err) {
      console.error('Upload failed:', err);
      if (err.message?.includes('Not authenticated')) {
        setError('Authentication session not active. Please sign in or click 1-Click Demo Login below.');
      } else {
        setError(err.message || 'Failed to upload document to cloud locker.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleAutoLoginAndUpload = async () => {
    try {
      setUploading(true);
      setError(null);
      await quickDemoLogin();
      if (onRequireAuth) onRequireAuth();
      // Retry upload
      handleSubmit(new Event('submit'));
    } catch (e) {
      setError('Failed to auto-sign in. Please sign in via the main login screen.');
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-slide-up">
        {/* Modal Header with 3D Visual Accent */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50/80 via-white to-blue-50/30">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center p-1.5 overflow-hidden">
              <img src={cloudStorage3D} alt="3D Cloud" className="w-full h-full object-contain" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#263238] tracking-tight">Upload to MyVault</h3>
              <p className="text-sm text-[#717171] font-semibold">Encrypted Cloud Document Locker</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={uploading}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
                <span className="font-semibold truncate">{error}</span>
              </div>
              {error.includes('authenticated') && (
                <button
                  type="button"
                  onClick={handleAutoLoginAndUpload}
                  className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs flex-shrink-0 shadow-xs flex items-center gap-1.5"
                >
                  <LogIn className="w-4 h-4" />
                  <span>1-Click Sign In</span>
                </button>
              )}
            </div>
          )}

          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 hover:border-[#4CAF4F] rounded-2xl p-7 text-center cursor-pointer bg-slate-50/50 hover:bg-[#E8F5E9]/30 transition-all duration-200 group shadow-xs"
          >
            <input
              type="file"
              multiple
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-14 h-14 mx-auto mb-3.5 rounded-2xl bg-white shadow-sm border border-slate-100 group-hover:scale-110 transition-transform flex items-center justify-center text-[#4CAF4F]">
              <Upload className="w-7 h-7" />
            </div>
            <p className="text-sm font-bold text-[#263238] tracking-tight">
              Click to select or drag and drop documents
            </p>
            <p className="text-xs text-[#717171] mt-1.5 font-medium">
              Supports PDF, PNG, JPG, WEBP, DOCX, XLSX, TXT, ZIP (up to 250 MB each)
            </p>
          </div>

          {/* Selected Files preview list */}
          {files.length > 0 && (
            <div className="max-h-40 overflow-y-auto space-y-2.5 border border-slate-100 rounded-2xl p-2.5 bg-slate-50/40">
              {files.map((f, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-100 text-sm shadow-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-[#E8F5E9] text-[#2E7D32]">
                      <File className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-[#263238] truncate">{f.name}</span>
                    <span className="text-xs text-[#717171] font-semibold">({formatBytes(f.size)})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Folder & Category Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#263238] mb-1.5">
                Target Folder
              </label>
              <select
                value={selectedFolder}
                onChange={(e) => setSelectedFolder(e.target.value)}
                className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all"
              >
                <option value="root">📁 Root / All Documents</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    📁 {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#263238] mb-1.5">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all"
              >
                {categories.length > 0 ? (
                  categories.map((c) => (
                    <option key={c.id || c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Identity Documents">Identity Documents</option>
                    <option value="Education Documents">Education Documents</option>
                    <option value="Banking and Financial Documents">Banking and Financial Documents</option>
                    <option value="Personal Documents">Personal Documents</option>
                    <option value="Certificates">Certificates</option>
                    <option value="Work Documents">Work Documents</option>
                    <option value="Medical Documents">Medical Documents</option>
                    <option value="Travel Documents">Travel Documents</option>
                    <option value="Other Documents">Other Documents</option>
                  </>
                )}
              </select>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-bold text-[#263238] mb-1.5">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. Identity, Official, Verified"
              className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-bold text-[#263238] mb-1.5">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add optional notes or descriptions..."
              rows={2}
              className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all resize-none"
            />
          </div>

          {/* Progress bar */}
          {uploading && (
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-sm font-bold text-[#263238]">
                <span>Encrypting & Storing in Supabase...</span>
                <span className="text-[#4CAF4F]">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#4CAF4F] to-[#2E7D32] h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-[#717171] font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#4CAF4F]" />
              <span>Zero-knowledge cloud encryption</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={uploading}
                className="px-5 py-2.5 text-sm font-bold text-[#717171] hover:text-[#263238] hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading || files.length === 0}
                className="px-6 py-2.5 text-sm font-extrabold bg-[#4CAF4F] hover:bg-[#388E3C] disabled:bg-slate-300 text-white rounded-lg transition-all flex items-center gap-2 shadow-sm hover:shadow-md active:scale-95"
              >
                {uploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Upload {files.length > 0 ? `(${files.length})` : ''}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
