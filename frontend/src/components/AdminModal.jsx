import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  Users,
  HardDrive,
  FileText,
  Mail,
  MessageSquare,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  LifeBuoy,
  Send
} from 'lucide-react';
import {
  supabase,
  getAdminUserSummaries,
  getContactEnquiries,
  updateContactEnquiry,
  deleteContactEnquiry,
  getAllSupportTicketsAdmin,
  updateAdminTicketStatus,
  addSupportTicketReply,
  deleteAdminTicket
} from '../supabaseClient';

function formatBytes(bytes = 0) {
  if (!bytes || bytes <= 0) return '0 MB';
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  const mb = bytes / (1024 * 1024);
  if (mb >= 0.1) return `${mb.toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

const STATUS_BADGE_MAP = {
  new: 'bg-amber-50 text-amber-700 border-amber-200',
  in_progress: 'bg-blue-50 text-blue-700 border-blue-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

const STATUS_LABEL_MAP = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved'
};

const TICKET_STATUS_BADGE_MAP = {
  open: 'bg-amber-50 text-amber-700 border-amber-200',
  in_progress: 'bg-blue-50 text-blue-700 border-blue-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  closed: 'bg-slate-100 text-slate-600 border-slate-200'
};

const TICKET_STATUS_LABEL_MAP = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed'
};

export default function AdminModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('tickets'); // 'tickets' | 'enquiries' | 'users'
  const [users, setUsers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [ticketFilter, setTicketFilter] = useState('all');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newQuotaGb, setNewQuotaGb] = useState('1');
  const [saving, setSaving] = useState(false);
  const [updatingEnquiryId, setUpdatingEnquiryId] = useState(null);
  const [updatingTicketId, setUpdatingTicketId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      loadAdminData();
    }
  }, [isOpen]);

  async function loadAdminData() {
    setLoading(true);
    setError(null);
    try {
      const [userRows, enquiryRows, ticketRows] = await Promise.all([
        getAdminUserSummaries(),
        getContactEnquiries(),
        getAllSupportTicketsAdmin()
      ]);
      setUsers(userRows);
      setEnquiries(enquiryRows);
      setTickets(ticketRows);
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setError(err.message || 'Failed to load admin data. Ensure your account has admin privileges.');
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'deactivated' : 'active';
    try {
      const { error: updateErr } = await supabase
        .from('profiles')
        .update({ status: newStatus })
        .eq('id', userId);
      if (updateErr) throw updateErr;
      await loadAdminData();
    } catch (e) {
      console.error('Failed to update status:', e);
      setError(e.message || 'Failed to update user status.');
    }
  };

  const handleUpdateQuota = async (userId) => {
    setSaving(true);
    setError(null);
    try {
      const bytes = Math.max(1, parseInt(newQuotaGb, 10) || 1) * 1024 * 1024 * 1024;
      const { error: quotaErr } = await supabase
        .from('profiles')
        .update({ storage_quota: bytes })
        .eq('id', userId);
      if (quotaErr) throw quotaErr;
      setSelectedUser(null);
      await loadAdminData();
    } catch (e) {
      console.error('Failed to update quota:', e);
      setError(e.message || 'Failed to update storage quota.');
    } finally {
      setSaving(false);
    }
  };

  const handleEnquiryStatusChange = async (enquiryId, nextStatus) => {
    setUpdatingEnquiryId(enquiryId);
    setError(null);
    try {
      const updated = await updateContactEnquiry(enquiryId, { status: nextStatus });
      setEnquiries((prev) => prev.map((item) => (item.id === enquiryId ? updated : item)));
    } catch (e) {
      console.error('Failed to update enquiry status:', e);
      setError(e.message || 'Failed to update enquiry status.');
    } finally {
      setUpdatingEnquiryId(null);
    }
  };

  const handleDeleteEnquiry = async (enquiryId) => {
    setUpdatingEnquiryId(enquiryId);
    setError(null);
    try {
      await deleteContactEnquiry(enquiryId);
      setEnquiries((prev) => prev.filter((item) => item.id !== enquiryId));
    } catch (e) {
      console.error('Failed to delete enquiry:', e);
      setError(e.message || 'Failed to delete enquiry.');
    } finally {
      setUpdatingEnquiryId(null);
    }
  };

  const handleTicketStatusChange = async (ticketId, nextStatus) => {
    setUpdatingTicketId(ticketId);
    setError(null);
    try {
      const updated = await updateAdminTicketStatus(ticketId, nextStatus);
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? updated : t)));
    } catch (e) {
      console.error('Failed to update ticket status:', e);
      setError(e.message || 'Failed to update ticket status.');
    } finally {
      setUpdatingTicketId(null);
    }
  };

  const handleAdminTicketReply = async (e, ticketId) => {
    e.preventDefault();
    const message = (replyDrafts[ticketId] || '').trim();
    if (!message) return;
    setUpdatingTicketId(ticketId);
    setError(null);
    try {
      const reply = await addSupportTicketReply({
        ticketId,
        message,
        senderRole: 'admin'
      });
      setReplyDrafts((prev) => ({ ...prev, [ticketId]: '' }));
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                updated_at: new Date().toISOString(),
                ticket_replies: [...(t.ticket_replies || []), reply]
              }
            : t
        )
      );
    } catch (err) {
      console.error('Failed to send ticket reply:', err);
      setError(err.message || 'Failed to send reply.');
    } finally {
      setUpdatingTicketId(null);
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    setUpdatingTicketId(ticketId);
    setError(null);
    try {
      await deleteAdminTicket(ticketId);
      setTickets((prev) => prev.filter((t) => t.id !== ticketId));
    } catch (err) {
      console.error('Failed to delete ticket:', err);
      setError(err.message || 'Failed to delete ticket.');
    } finally {
      setUpdatingTicketId(null);
    }
  };

  if (!isOpen) return null;

  const newEnquiryCount = enquiries.filter((e) => e.status === 'new').length;
  const openTicketsCount = tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length;
  const filteredEnquiries =
    statusFilter === 'all' ? enquiries : enquiries.filter((e) => e.status === statusFilter);
  const filteredTickets =
    ticketFilter === 'all' ? tickets : tickets.filter((t) => t.status === ticketFilter);
  const usersById = new Map(users.map((u) => [u.id, u]));
  const totalDocsCount = users.reduce((sum, u) => sum + Number(u.doc_count || 0), 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col animate-scale-up">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Admin Control Center</h3>
              <p className="text-xs text-slate-400">Contact Us enquiries, user accounts & quota administration</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAdminData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 transition-colors"
              title="Refresh admin data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 px-6 pt-4 border-b border-slate-100 bg-white">
          <button
            type="button"
            onClick={() => setActiveTab('tickets')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'tickets'
                ? 'border-[#4CAF4F] text-[#263238]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>Support Tickets</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                openTicketsCount > 0
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {openTicketsCount > 0 ? `${openTicketsCount} active` : tickets.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('enquiries')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'enquiries'
                ? 'border-[#4CAF4F] text-[#263238]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Contact Enquiries</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                newEnquiryCount > 0
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {newEnquiryCount > 0 ? `${newEnquiryCount} new` : enquiries.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'users'
                ? 'border-[#4CAF4F] text-[#263238]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>User Management</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-600">
              {users.length}
            </span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading admin dashboard data...</div>
          ) : activeTab === 'tickets' ? (
            <div className="space-y-4">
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
                    { id: 'closed', label: `Closed (${tickets.filter((t) => t.status === 'closed').length})` }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setTicketFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        ticketFilter === f.id
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredTickets.length === 0 ? (
                <div className="py-14 text-center bg-slate-50/70 rounded-2xl border border-slate-100">
                  <LifeBuoy className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No support tickets found</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Issue tickets raised by logged-in users from their dashboard Help Center appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTickets.map((ticket) => {
                    const ticketUser = usersById.get(ticket.user_id);
                    const isUpdating = updatingTicketId === ticket.id;
                    return (
                      <div
                        key={ticket.id}
                        className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-black text-[#4CAF4F]">
                                {ticket.ticket_number}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  TICKET_STATUS_BADGE_MAP[ticket.status] || TICKET_STATUS_BADGE_MAP.open
                                }`}
                              >
                                {TICKET_STATUS_LABEL_MAP[ticket.status] || ticket.status}
                              </span>
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                                {ticket.category}
                              </span>
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-sky-50 text-sky-700">
                                {ticket.priority}
                              </span>
                            </div>
                            <h4 className="text-sm font-extrabold text-slate-900">{ticket.subject}</h4>
                            <p className="text-xs text-slate-500">
                              From:{' '}
                              <span className="font-semibold text-slate-800">
                                {ticketUser?.full_name || 'Vault User'} ({ticketUser?.email || ticket.user_id})
                              </span>
                              {' • '}
                              {new Date(ticket.created_at).toLocaleString()}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={ticket.status}
                              disabled={isUpdating}
                              onChange={(e) => handleTicketStatusChange(ticket.id, e.target.value)}
                              className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20"
                            >
                              <option value="open">Open</option>
                              <option value="in_progress">In Progress</option>
                              <option value="resolved">Resolved</option>
                              <option value="closed">Closed</option>
                            </select>

                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleDeleteTicket(ticket.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete ticket"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100 whitespace-pre-wrap leading-relaxed">
                          {ticket.description}
                        </p>

                        {(ticket.ticket_replies || []).length > 0 && (
                          <div className="space-y-2 pl-3 border-l-2 border-slate-200">
                            {ticket.ticket_replies.map((rep) => (
                              <div
                                key={rep.id}
                                className={`p-2.5 rounded-xl text-xs ${
                                  rep.sender_role === 'admin'
                                    ? 'bg-[#E8F5E9]/60 text-[#263238]'
                                    : 'bg-slate-50 text-slate-700'
                                }`}
                              >
                                <div className="flex items-center justify-between text-[10px] font-bold mb-0.5">
                                  <span className={rep.sender_role === 'admin' ? 'text-[#2E7D32]' : 'text-slate-600'}>
                                    {rep.sender_role === 'admin' ? 'Admin Support Reply' : 'User Follow-up'}
                                  </span>
                                  <span className="text-slate-400">
                                    {new Date(rep.created_at).toLocaleString()}
                                  </span>
                                </div>
                                <p className="whitespace-pre-wrap">{rep.message}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <form
                          onSubmit={(e) => handleAdminTicketReply(e, ticket.id)}
                          className="flex items-center gap-2 pt-1"
                        >
                          <input
                            type="text"
                            value={replyDrafts[ticket.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [ticket.id]: e.target.value }))
                            }
                            placeholder="Write a support response to this user..."
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                          />
                          <button
                            type="submit"
                            disabled={isUpdating || !(replyDrafts[ticket.id] || '').trim()}
                            className="px-3.5 py-1.5 bg-[#4CAF4F] hover:bg-[#388E3C] disabled:opacity-50 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <Send className="w-3 h-3" />
                            <span>Reply</span>
                          </button>
                        </form>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === 'enquiries' ? (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                  {[
                    { id: 'all', label: `All (${enquiries.length})` },
                    { id: 'new', label: `New (${enquiries.filter((e) => e.status === 'new').length})` },
                    {
                      id: 'in_progress',
                      label: `In Progress (${enquiries.filter((e) => e.status === 'in_progress').length})`
                    },
                    {
                      id: 'resolved',
                      label: `Resolved (${enquiries.filter((e) => e.status === 'resolved').length})`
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

              {filteredEnquiries.length === 0 ? (
                <div className="py-14 text-center bg-slate-50/70 rounded-2xl border border-slate-100">
                  <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No enquiries found</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Messages submitted via the homepage Contact Us form appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredEnquiries.map((enquiry) => {
                    const isUpdating = updatingEnquiryId === enquiry.id;
                    return (
                      <div
                        key={enquiry.id}
                        className="p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-slate-300 transition-colors space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <h4 className="text-sm font-extrabold text-slate-900">{enquiry.name}</h4>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  STATUS_BADGE_MAP[enquiry.status] || STATUS_BADGE_MAP.new
                                }`}
                              >
                                {STATUS_LABEL_MAP[enquiry.status] || enquiry.status}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                              <a
                                href={`mailto:${enquiry.email}?subject=${encodeURIComponent('Re: Your MyVault Cloud Enquiry')}`}
                                className="inline-flex items-center gap-1 text-[#4CAF4F] font-semibold hover:underline"
                              >
                                <Mail className="w-3 h-3" />
                                <span>{enquiry.email}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                              <span className="inline-flex items-center gap-1 text-slate-400">
                                <Clock className="w-3 h-3" />
                                <span>{new Date(enquiry.created_at).toLocaleString()}</span>
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={enquiry.status}
                              disabled={isUpdating}
                              onChange={(e) => handleEnquiryStatusChange(enquiry.id, e.target.value)}
                              className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20"
                            >
                              <option value="new">New</option>
                              <option value="in_progress">In Progress</option>
                              <option value="resolved">Resolved</option>
                            </select>

                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleDeleteEnquiry(enquiry.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete enquiry"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100 whitespace-pre-wrap leading-relaxed">
                          {enquiry.message}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Top Metrics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 text-xs font-medium">
                    <Users className="w-4 h-4" />
                    <span>Registered Users</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{users.length}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 text-xs font-medium">
                    <FileText className="w-4 h-4" />
                    <span>Total Vault Docs</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{totalDocsCount}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 text-xs font-medium">
                    <HardDrive className="w-4 h-4" />
                    <span>Data Isolation</span>
                  </div>
                  <p className="text-2xl font-bold text-emerald-600 mt-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>RLS Active</span>
                  </p>
                </div>
              </div>

              {/* Users Table */}
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-3">Registered Accounts & Storage Quotas</h4>
                <div className="border border-slate-100 rounded-2xl overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                        <th className="py-3 px-4">User</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Usage / Quota</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {users.map((u) => {
                        const quotaGb = ((u.storage_quota || 1073741824) / (1024 * 1024 * 1024)).toFixed(0);
                        return (
                          <tr key={u.id} className="hover:bg-slate-50/50">
                            <td className="py-3 px-4">
                              <p className="font-semibold text-slate-900">{u.full_name || 'Anonymous'}</p>
                              <p className="text-[11px] text-slate-400">{u.email}</p>
                            </td>
                            <td className="py-3 px-4 uppercase font-semibold text-[11px] text-blue-600">
                              {u.role}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.status === 'active'
                                    ? 'bg-emerald-50 text-emerald-600'
                                    : 'bg-rose-50 text-rose-600'
                                }`}
                              >
                                {u.status || 'active'}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-medium text-slate-700">
                              <span>{formatBytes(Number(u.used_bytes || 0))}</span>
                              <span className="text-slate-400"> / {quotaGb} GB</span>
                              <span className="block text-[10px] text-slate-400">
                                {Number(u.doc_count || 0)} files
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right space-x-2">
                              <button
                                onClick={() => {
                                  setSelectedUser(u);
                                  setNewQuotaGb(quotaGb);
                                }}
                                className="px-2.5 py-1 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-lg text-xs font-medium"
                              >
                                Set Quota
                              </button>
                              <button
                                onClick={() => handleUpdateUserStatus(u.id, u.status || 'active')}
                                className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                                  u.status === 'active'
                                    ? 'text-rose-600 hover:bg-rose-50'
                                    : 'text-emerald-600 hover:bg-emerald-50'
                                }`}
                              >
                                {u.status === 'active' ? 'Deactivate' : 'Activate'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Edit Quota Drawer */}
              {selectedUser && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <h5 className="text-xs font-bold text-slate-800 mb-2">
                    Update Storage Limit for {selectedUser.full_name || selectedUser.email}
                  </h5>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="1"
                      max="1000"
                      value={newQuotaGb}
                      onChange={(e) => setNewQuotaGb(e.target.value)}
                      className="w-32 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                    />
                    <span className="text-xs text-slate-500 font-medium">GB</span>
                    <button
                      onClick={() => handleUpdateQuota(selectedUser.id)}
                      disabled={saving}
                      className="px-4 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
                    >
                      {saving ? 'Updating...' : 'Save Limit'}
                    </button>
                    <button
                      onClick={() => setSelectedUser(null)}
                      className="text-xs text-slate-500 hover:text-slate-800"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
