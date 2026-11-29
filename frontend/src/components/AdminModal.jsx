import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  Users,
  HardDrive,
  FileText,
  Activity,
  CheckCircle,
  XCircle,
  Edit2
} from 'lucide-react';
import { supabase } from '../supabaseClient';

export default function AdminModal({ isOpen, onClose }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newQuotaGb, setNewQuotaGb] = useState('10');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadAdminData();
    }
  }, [isOpen]);

  async function loadAdminData() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*, documents(count, file_size)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'deactivated' : 'active';
    try {
      await supabase
        .from('profiles')
        .update({ status: newStatus })
        .eq('id', userId);
      loadAdminData();
    } catch (e) {
      console.error('Failed to update status', e);
    }
  };

  const handleUpdateQuota = async (userId) => {
    setSaving(true);
    try {
      const bytes = parseInt(newQuotaGb) * 1024 * 1024 * 1024;
      await supabase
        .from('profiles')
        .update({ storage_quota: bytes })
        .eq('id', userId);
      setSelectedUser(null);
      loadAdminData();
    } catch (e) {
      console.error('Failed to update quota', e);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Admin Control Center</h3>
              <p className="text-xs text-slate-400">Platform management & user storage administration</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading admin statistics...</div>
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
                  <p className="text-2xl font-bold text-slate-900 mt-2">
                    {users.reduce((sum, u) => sum + (u.documents?.length || 0), 0)}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 text-xs font-medium">
                    <HardDrive className="w-4 h-4" />
                    <span>Active Storage Policies</span>
                  </div>
                  <p className="text-2xl font-bold text-emerald-600 mt-2">RLS Active</p>
                </div>
              </div>

              {/* Users Table */}
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-3">User Management</h4>
                <div className="border border-slate-100 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                        <th className="py-3 px-4">User</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Quota</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {users.map((u) => {
                        const quotaGb = ((u.storage_quota || 10737418240) / (1024 * 1024 * 1024)).toFixed(0);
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
                              {quotaGb} GB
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
                                onClick={() => handleUpdateStatus(u.id, u.status || 'active')}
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
