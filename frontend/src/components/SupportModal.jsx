import React, { useState, useEffect } from 'react';
import {
  X,
  HelpCircle,
  Plus,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  AlertCircle,
  LifeBuoy,
  ShieldCheck,
  HardDrive,
  Share2,
  FolderOpen,
  RefreshCw
} from 'lucide-react';
import {
  SUPPORT_TICKET_CATEGORIES,
  getMySupportTickets,
  createSupportTicket,
  addSupportTicketReply,
  updateMySupportTicketStatus
} from '../supabaseClient';

const STATUS_STYLES = {
  open: 'bg-amber-50 text-amber-700 border-amber-200',
  in_progress: 'bg-blue-50 text-blue-700 border-blue-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  closed: 'bg-slate-100 text-slate-600 border-slate-200'
};

const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed'
};

const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-sky-50 text-sky-700',
  high: 'bg-orange-50 text-orange-700',
  urgent: 'bg-rose-50 text-rose-700'
};

const QUICK_HELP_ITEMS = [
  {
    icon: HardDrive,
    title: 'How is my 1 GB free storage calculated?',
    answer:
      'Every registered account has an isolated 1 GB (1,073,741,824 bytes) vault quota. Active uploaded files count toward your quota; moving files to Recycle Bin frees active space once permanently deleted.'
  },
  {
    icon: ShieldCheck,
    title: 'Who can access my uploaded files?',
    answer:
      'Only your authenticated user account (UUID) can access your folders, documents, and tickets. Row-Level Security (RLS) isolates every database query and storage file strictly to your account.'
  },
  {
    icon: Share2,
    title: 'How do secure shared links work?',
    answer:
      'Use the Share button on any document to generate a tokenized link with optional expiration days, view-only or download permission, and optional password protection. You can revoke links anytime.'
  },
  {
    icon: FolderOpen,
    title: 'What file types and sizes can I upload?',
    answer:
      'You can upload PDF, PNG, JPG, WEBP, DOCX, XLSX, TXT, and ZIP files up to 250 MB per file within your remaining 1 GB personal vault allowance.'
  }
];

export default function SupportModal({
  isOpen,
  onClose,
  user,
  onTicketsChanged = () => {}
}) {
  const [activeTab, setActiveTab] = useState('tickets'); // 'tickets' | 'new' | 'help'
  const [tickets, setTickets] = useState([]);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Create Ticket Form State
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState(SUPPORT_TICKET_CATEGORIES[0]);
  const [priority, setPriority] = useState('medium');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reply State
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      loadTickets();
    }
  }, [isOpen, user]);

  async function loadTickets(preferSelectId = null) {
    setLoading(true);
    setError(null);
    try {
      const list = await getMySupportTickets();
      setTickets(list);
      onTicketsChanged(list);
      if (preferSelectId) {
        setSelectedTicketId(preferSelectId);
      } else if (list.length > 0 && (!selectedTicketId || !list.some((t) => t.id === selectedTicketId))) {
        setSelectedTicketId(list[0].id);
      }
    } catch (err) {
      console.error('Failed to load support tickets:', err);
      setError(err.message || 'Could not load your support tickets.');
    } finally {
      setLoading(false);
    }
  }

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const created = await createSupportTicket({
        subject,
        category,
        priority,
        description
      });
      setSubject('');
      setDescription('');
      setPriority('medium');
      setCategory(SUPPORT_TICKET_CATEGORIES[0]);
      setActiveTab('tickets');
      await loadTickets(created.id);
    } catch (err) {
      console.error('Failed to create ticket:', err);
      setError(err.message || 'Failed to submit support ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setError(null);
    setSendingReply(true);
    try {
      const reply = await addSupportTicketReply({
        ticketId: selectedTicket.id,
        message: replyText,
        senderRole: 'user'
      });
      setReplyText('');
      setTickets((prev) =>
        prev.map((t) =>
          t.id === selectedTicket.id
            ? {
                ...t,
                updated_at: new Date().toISOString(),
                ticket_replies: [...(t.ticket_replies || []), reply]
              }
            : t
        )
      );
    } catch (err) {
      console.error('Failed to post reply:', err);
      setError(err.message || 'Failed to send reply.');
    } finally {
      setSendingReply(false);
    }
  };

  const handleToggleClose = async (ticket) => {
    const nextStatus = ticket.status === 'closed' ? 'open' : 'closed';
    setUpdatingStatus(true);
    setError(null);
    try {
      const updated = await updateMySupportTicketStatus(ticket.id, nextStatus);
      const nextTickets = tickets.map((t) => (t.id === ticket.id ? updated : t));
      setTickets(nextTickets);
      onTicketsChanged(nextTickets);
    } catch (err) {
      console.error('Failed to update ticket status:', err);
      setError(err.message || 'Failed to update ticket status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (!isOpen || !user) return null;

  const filteredTickets =
    statusFilter === 'all' ? tickets : tickets.filter((t) => t.status === statusFilter);
  const selectedTicket =
    tickets.find((t) => t.id === selectedTicketId) || filteredTickets[0] || null;
  const openCount = tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col animate-scale-up">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-[#F5F7FA] to-[#E8F5E9]/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#4CAF4F] text-white flex items-center justify-center shadow-xs">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#263238] tracking-tight">
                Help & Support Center
              </h3>
              <p className="text-xs text-[#717171] font-medium">
                Private support desk for {user.email} • Submit & track multiple issue tickets
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('new');
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-xs font-extrabold shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Issue Ticket</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-white rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-3 border-b border-slate-100 bg-white">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('tickets');
                setError(null);
              }}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'tickets'
                  ? 'border-[#4CAF4F] text-[#263238]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>My Tickets</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  openCount > 0 ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tickets.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('new');
                setError(null);
              }}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'new'
                  ? 'border-[#4CAF4F] text-[#263238]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Raise New Ticket</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('help');
                setError(null);
              }}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'help'
                  ? 'border-[#4CAF4F] text-[#263238]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <LifeBuoy className="w-3.5 h-3.5" />
              <span>Quick Help & FAQs</span>
            </button>
          </div>

          {activeTab === 'tickets' && (
            <button
              type="button"
              onClick={() => loadTickets()}
              disabled={loading}
              className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          )}
        </div>

        {/* Main Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                  {[
                    { id: 'all', label: `All (${tickets.length})` },
                    { id: 'open', label: `Open (${tickets.filter((t) => t.status === 'open').length})` },
                    {
                      id: 'in_progress',
                      label: `In Progress (${tickets.filter((t) => t.status === 'in_progress').length})`
                    },
                    {
                      id: 'resolved',
                      label: `Resolved (${tickets.filter((t) => t.status === 'resolved').length})`
                    },
                    {
                      id: 'closed',
                      label: `Closed (${tickets.filter((t) => t.status === 'closed').length})`
                    }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        statusFilter === f.id
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="py-16 text-center text-xs text-slate-400">Loading your support tickets...</div>
              ) : filteredTickets.length === 0 ? (
                <div className="py-14 text-center bg-[#F5F7FA] rounded-2xl border border-slate-100">
                  <LifeBuoy className="w-10 h-10 text-[#4CAF4F] mx-auto mb-3 opacity-80" />
                  <h4 className="text-sm font-extrabold text-[#263238]">
                    {tickets.length === 0 ? 'No support tickets yet' : 'No tickets match this filter'}
                  </h4>
                  <p className="text-xs text-[#717171] mt-1 max-w-md mx-auto">
                    Have an upload problem, quota question, or bug to report? Raise as many separate issue tickets as you need.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('new')}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-xs font-bold shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Your First Ticket</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[380px]">
                  {/* Left Pane: Tickets List */}
                  <div className="lg:col-span-5 space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                    {filteredTickets.map((t) => {
                      const isSelected = selectedTicket?.id === t.id;
                      const replyCount = t.ticket_replies?.length || 0;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTicketId(t.id)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all ${
                            isSelected
                              ? 'bg-[#E8F5E9]/40 border-[#4CAF4F] shadow-2xs'
                              : 'bg-white border-slate-200/80 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[11px] font-black text-[#4CAF4F] tracking-wide">
                              {t.ticket_number}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                STATUS_STYLES[t.status] || STATUS_STYLES.open
                              }`}
                            >
                              {STATUS_LABELS[t.status] || t.status}
                            </span>
                          </div>
                          <h4 className="text-sm font-extrabold text-[#263238] line-clamp-1">
                            {t.subject}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-[#717171]">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                              {t.category}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md font-bold uppercase text-[10px] ${
                                PRIORITY_STYLES[t.priority] || PRIORITY_STYLES.medium
                              }`}
                            >
                              {t.priority}
                            </span>
                            {replyCount > 0 && (
                              <span className="ml-auto inline-flex items-center gap-1 text-slate-500 font-semibold">
                                <MessageSquare className="w-3 h-3" />
                                {replyCount}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right Pane: Ticket Details & Thread */}
                  {selectedTicket && (
                    <div className="lg:col-span-7 bg-[#F5F7FA] rounded-2xl border border-slate-200/80 p-5 flex flex-col max-h-[460px]">
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200/80">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-black text-[#4CAF4F]">
                              {selectedTicket.ticket_number}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                STATUS_STYLES[selectedTicket.status] || STATUS_STYLES.open
                              }`}
                            >
                              {STATUS_LABELS[selectedTicket.status] || selectedTicket.status}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                PRIORITY_STYLES[selectedTicket.priority] || PRIORITY_STYLES.medium
                              }`}
                            >
                              {selectedTicket.priority} priority
                            </span>
                          </div>
                          <h4 className="text-base font-extrabold text-[#263238] mt-1">
                            {selectedTicket.subject}
                          </h4>
                          <p className="text-[11px] text-[#717171] mt-0.5 flex items-center gap-2">
                            <span>{selectedTicket.category}</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(selectedTicket.created_at).toLocaleString()}
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={updatingStatus}
                          onClick={() => handleToggleClose(selectedTicket)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                            selectedTicket.status === 'closed'
                              ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300 hover:text-emerald-700'
                          }`}
                        >
                          {selectedTicket.status === 'closed' ? 'Reopen Ticket' : 'Mark Closed'}
                        </button>
                      </div>

                      {/* Conversation Scroll */}
                      <div className="flex-1 overflow-y-auto py-4 space-y-3">
                        {/* Original Issue Description */}
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/70 shadow-2xs">
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1">
                            <span className="text-[#263238]">You (Issue Description)</span>
                            <span>{new Date(selectedTicket.created_at).toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-[#263238] whitespace-pre-wrap leading-relaxed">
                            {selectedTicket.description}
                          </p>
                        </div>

                        {/* Follow-up Replies */}
                        {(selectedTicket.ticket_replies || []).map((rep) => {
                          const isAdmin = rep.sender_role === 'admin';
                          return (
                            <div
                              key={rep.id}
                              className={`p-3.5 rounded-2xl border ${
                                isAdmin
                                  ? 'bg-[#E8F5E9]/60 border-[#C8E6C9]'
                                  : 'bg-white border-slate-200/70'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                                <span className={isAdmin ? 'text-[#2E7D32]' : 'text-[#263238]'}>
                                  {isAdmin ? 'MyVault Support Team' : 'You'}
                                </span>
                                <span className="text-slate-400">
                                  {new Date(rep.created_at).toLocaleString()}
                                </span>
                              </div>
                              <p className="text-xs text-[#263238] whitespace-pre-wrap leading-relaxed">
                                {rep.message}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      {/* Reply Input */}
                      {selectedTicket.status !== 'closed' ? (
                        <form onSubmit={handleSendReply} className="pt-3 border-t border-slate-200/80 flex gap-2">
                          <input
                            type="text"
                            required
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write a follow-up message or add details..."
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                          />
                          <button
                            type="submit"
                            disabled={sendingReply || !replyText.trim()}
                            className="px-4 py-2 bg-[#4CAF4F] hover:bg-[#388E3C] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{sendingReply ? 'Sending...' : 'Reply'}</span>
                          </button>
                        </form>
                      ) : (
                        <div className="pt-3 border-t border-slate-200/80 text-center text-[11px] font-semibold text-slate-500">
                          This ticket is closed. Click "Reopen Ticket" above if you need more help.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'new' && (
            <form onSubmit={handleCreateTicket} className="max-w-2xl mx-auto space-y-5">
              <div>
                <label className="block text-xs font-extrabold text-[#263238] mb-2">
                  Select Issue Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SUPPORT_TICKET_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                        category === cat
                          ? 'bg-[#E8F5E9] border-[#4CAF4F] text-[#2E7D32] shadow-2xs'
                          : 'bg-[#F5F7FA] border-slate-200 text-[#4D4D4D] hover:bg-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-extrabold text-[#263238] mb-1.5">
                    Issue Subject
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={180}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Briefly summarize the issue you are experiencing"
                    className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#263238] mb-1.5">
                    Priority Level
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#263238] mb-1.5">
                  Describe Your Issue
                </label>
                <textarea
                  rows={5}
                  required
                  maxLength={5000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Include steps to reproduce, file type/size, or any error message you saw..."
                  className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl p-4 text-sm font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('tickets')}
                  className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-[#4CAF4F] hover:bg-[#388E3C] disabled:opacity-60 text-white rounded-xl text-xs font-extrabold shadow-sm flex items-center gap-2"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Submit Support Ticket</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'help' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {QUICK_HELP_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200/80 space-y-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        <h4 className="text-sm font-extrabold text-[#263238]">{item.title}</h4>
                      </div>
                      <p className="text-xs text-[#717171] leading-relaxed font-medium">
                        {item.answer}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-r from-[#263238] to-slate-800 text-white flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-extrabold">Need direct assistance with a specific issue?</h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Create a dedicated support ticket and track replies directly inside your vault.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('new')}
                  className="px-4 py-2.5 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Raise Support Ticket</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
