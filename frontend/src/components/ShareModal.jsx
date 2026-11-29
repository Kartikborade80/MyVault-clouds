import React, { useState } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  Lock,
  Clock,
  ShieldAlert,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { createShareLink } from '../supabaseClient';

export default function ShareModal({
  isOpen,
  onClose,
  document
}) {
  const [permission, setPermission] = useState('view');
  const [expiryDays, setExpiryDays] = useState('7');
  const [password, setPassword] = useState('');
  const [shareResult, setShareResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !document) return null;

  const handleGenerateLink = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const share = await createShareLink({
        documentId: document.id,
        expiresInDays: expiryDays === 'never' ? null : expiryDays,
        permission,
        password: password.trim() ? password.trim() : null
      });

      const fullUrl = `${window.location.origin}/share/${share.token}`;
      setShareResult({ ...share, fullUrl });
    } catch (err) {
      console.error('Failed to create share link:', err);
      setError('Failed to generate share link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!shareResult?.fullUrl) return;
    navigator.clipboard.writeText(shareResult.fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Secure Document Sharing</h3>
              <p className="text-xs text-slate-400 truncate max-w-xs">{document.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs">
              {error}
            </div>
          )}

          {!shareResult ? (
            <form onSubmit={handleGenerateLink} className="space-y-4">
              {/* Permission */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Recipient Permission
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPermission('view')}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      permission === 'view'
                        ? 'border-purple-600 bg-purple-50/40 text-purple-900 font-semibold ring-2 ring-purple-600/10'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <p className="text-xs font-bold">View Only</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Recipient cannot download</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPermission('download')}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      permission === 'download'
                        ? 'border-purple-600 bg-purple-50/40 text-purple-900 font-semibold ring-2 ring-purple-600/10'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <p className="text-xs font-bold">View & Download</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Recipient can download file</p>
                  </button>
                </div>
              </div>

              {/* Expiry */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Link Expiration
                </label>
                <select
                  value={expiryDays}
                  onChange={(e) => setExpiryDays(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="1">Expires in 24 hours (1 day)</option>
                  <option value="7">Expires in 7 days</option>
                  <option value="30">Expires in 30 days</option>
                  <option value="never">Never expires (Manual revoke)</option>
                </select>
              </div>

              {/* Optional Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password Protection (Optional)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Require password to access..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-xs font-bold transition-colors flex items-center justify-center gap-2 shadow-xs"
                >
                  {loading ? (
                    <span>Generating Secure Link...</span>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Create Secure Share Link</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 py-2">
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-center">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                  <Check className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-emerald-900">Share Link Ready</h4>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Anyone with this link {shareResult.password_hash ? 'and password ' : ''}can view the document.
                </p>
              </div>

              {/* URL input box */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Shareable Link URL
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareResult.fullUrl}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-mono select-all focus:outline-none"
                  />
                  <button
                    onClick={copyToClipboard}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors flex-shrink-0"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setShareResult(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 font-medium"
                >
                  Create another link
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
