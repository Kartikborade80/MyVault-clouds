import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://otqwjlmyqxyqkhnteaze.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im90cXdqbG15cXh5cWtobnRlYXplIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5Mjg0NTksImV4cCI6MjExMTUwNDQ1OX0.Y30-DXwqp4wgV_VFso6SD-bxxEH18G5aECKRkl56qHc';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: window.localStorage
  }
});

// ==========================================
// BULLETPROOF AUTHENTICATION SERVICES
// ==========================================

export async function ensureAuth() {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      if (session.user.email === 'demo@myvault.com') {
        // Purge legacy demo auto-session
        await supabase.auth.signOut();
        localStorage.removeItem('myvault_active_user');
        return null;
      }
      localStorage.setItem('myvault_active_user', JSON.stringify(session.user));
      return session.user;
    }
  } catch (err) {
    console.warn('ensureAuth warning:', err);
  }
  localStorage.removeItem('myvault_active_user');
  return null;
}

export async function getCurrentUser() {
  return await ensureAuth();
}

export async function signUp({ email, password, fullName, mobile, country }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        mobile: mobile || '',
        country: country || ''
      }
    }
  });
  if (error) throw error;

  // If session created, persist
  if (data?.session?.user) {
    localStorage.setItem('myvault_active_user', JSON.stringify(data.session.user));
  }
  return data;
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  if (error) throw error;

  if (data?.user) {
    localStorage.setItem('myvault_active_user', JSON.stringify(data.user));
    await recordActivity('Login', `User signed in successfully from ${navigator.userAgent.slice(0, 50)}`);
  }
  return data;
}

export async function signInWithGoogle() {
  // Pre-check whether Google OAuth provider is enabled on Supabase so users are not sent to a raw JSON 400 error page
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: supabaseAnonKey }
    });
    if (res.ok) {
      const settings = await res.json();
      if (!settings?.external?.google) {
        throw new Error(
          'Google Sign-In is not enabled in Supabase Auth yet. Enable Google provider (Client ID & Secret) in Supabase Dashboard → Authentication → Providers → Google, or sign in with Email & Password.'
        );
      }
    }
  } catch (err) {
    if (err.message?.includes('Google Sign-In is not enabled')) {
      throw err;
    }
    // If settings check fails due to network/CORS, fall through to Supabase OAuth flow
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account'
      }
    }
  });
  if (error) throw error;
  return data;
}

export async function quickDemoLogin() {
  try {
    const data = await signIn({ email: 'demo@myvault.com', password: 'Demo@123456' });
    return data;
  } catch (e) {
    // If not existing, sign in as kartikborade80
    console.warn('Demo login attempt:', e);
    throw e;
  }
}

export async function signOut() {
  localStorage.removeItem('myvault_active_user');
  const { error } = await supabase.auth.signOut();
  if (error) console.warn('SignOut warning:', error);
}

export async function resetPassword(email) {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`
  });
  if (error) throw error;
  return data;
}

export async function updatePassword(newPassword) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword
  });
  if (error) throw error;
  await recordActivity('Password Change', 'Password was updated');
  return data;
}

// ==========================================
// PROFILE SERVICES
// ==========================================

export async function getProfile(userId) {
  if (!userId) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error && error.code !== 'PGRST116') {
    console.warn('getProfile error:', error);
  }
  return data;
}

export async function updateProfile(userId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function uploadAvatar(userId, file) {
  const fileExt = file.name.split('.').pop();
  const filePath = `${userId}/avatar-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('myvault_avatars')
    .upload(filePath, file, { upsert: true });

  if (uploadError) throw uploadError;

  const { data: { publicUrl } } = supabase.storage
    .from('myvault_avatars')
    .getPublicUrl(filePath);

  await updateProfile(userId, { avatar_url: publicUrl });
  return publicUrl;
}

// ==========================================
// FOLDER SERVICES
// ==========================================

export async function getFolders() {
  const user = await getCurrentUser();
  if (!user) return [];

  const { data: folders, error } = await supabase
    .from('folders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true });

  if (error) {
    console.warn('getFolders error:', error);
    return [];
  }

  // Calculate file counts safely
  const { data: docs } = await supabase
    .from('documents')
    .select('id, folder_id, file_size')
    .eq('user_id', user.id)
    .eq('is_recycle_bin', false);

  const docList = docs || [];

  return (folders || []).map(f => {
    const fDocs = docList.filter(d => d.folder_id === f.id);
    return {
      ...f,
      file_count: fDocs.length,
      total_size: fDocs.reduce((sum, d) => sum + (d.file_size || 0), 0)
    };
  });
}

export async function createFolder({ name, parentId = null, color = '#10B981' }) {
  const user = await ensureAuth();
  if (!user) throw new Error('Not authenticated. Please sign in to create folders.');

  const { data, error } = await supabase
    .from('folders')
    .insert([{
      user_id: user.id,
      name,
      parent_id: parentId,
      color
    }])
    .select()
    .single();

  if (error) throw error;
  await recordActivity('Folder Created', `Created folder "${name}"`);
  return data;
}

export async function updateFolder(folderId, { name, color }) {
  const { data, error } = await supabase
    .from('folders')
    .update({ name, color, updated_at: new Date().toISOString() })
    .eq('id', folderId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteFolder(folderId) {
  await supabase
    .from('documents')
    .update({ folder_id: null })
    .eq('folder_id', folderId);

  const { error } = await supabase
    .from('folders')
    .delete()
    .eq('id', folderId);

  if (error) throw error;
  await recordActivity('Folder Deleted', 'Deleted a folder');
}

// ==========================================
// CATEGORY SERVICES
// ==========================================

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.warn('getCategories error:', error);
    return [];
  }
  return data || [];
}

export async function createCategory({ name, color = '#3B82F6', icon = 'folder' }) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('categories')
    .insert([{
      user_id: user.id,
      name,
      color,
      icon
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==========================================
// DOCUMENT SERVICES (Cloud Storage & RLS)
// ==========================================

export async function getDocuments({
  folderId,
  category,
  search,
  format,
  tag,
  isFavorite,
  recycleBin = false,
  sort = 'newest'
} = {}) {
  const user = await getCurrentUser();
  if (!user) return [];

  let query = supabase
    .from('documents')
    .select('*')
    .eq('user_id', user.id);

  if (recycleBin) {
    query = query.eq('is_recycle_bin', true);
  } else {
    query = query.eq('is_recycle_bin', false);
    if (folderId !== undefined && folderId !== null && folderId !== '') {
      if (folderId === 'root') {
        query = query.is('folder_id', null);
      } else {
        query = query.eq('folder_id', folderId);
      }
    }
  }

  if (category) {
    query = query.eq('category', category);
  }

  if (isFavorite) {
    query = query.eq('is_favorite', true);
  }

  if (format) {
    query = query.ilike('file_ext', format);
  }

  if (search) {
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
  }

  if (tag) {
    query = query.contains('tags', [tag]);
  }

  switch (sort) {
    case 'oldest':
      query = query.order('created_at', { ascending: true });
      break;
    case 'name_asc':
      query = query.order('name', { ascending: true });
      break;
    case 'name_desc':
      query = query.order('name', { ascending: false });
      break;
    case 'size_desc':
      query = query.order('file_size', { ascending: false });
      break;
    case 'size_asc':
      query = query.order('file_size', { ascending: true });
      break;
    case 'newest':
    default:
      query = query.order('created_at', { ascending: false });
      break;
  }

  const { data, error } = await query;
  if (error) {
    console.warn('getDocuments error:', error);
    return [];
  }
  return data || [];
}

export async function uploadDocumentFile({
  file,
  folderId = null,
  category = 'Other Documents',
  description = '',
  tags = []
}) {
  const user = await ensureAuth();
  if (!user) {
    throw new Error('Not authenticated. Please sign in to upload documents.');
  }

  // Check storage quota (1 GB = 1,073,741,824 bytes)
  const profile = await getProfile(user.id);
  const quota = profile?.storage_quota || 1073741824;

  const { data: currentDocs } = await supabase
    .from('documents')
    .select('file_size')
    .eq('user_id', user.id)
    .eq('is_recycle_bin', false);

  const used = (currentDocs || []).reduce((sum, d) => sum + (d.file_size || 0), 0);
  if (used + file.size > quota) {
    const freeMb = Math.max(0, (quota - used) / (1024 * 1024)).toFixed(1);
    throw new Error(`Storage limit of 1 GB reached. You have only ${freeMb} MB remaining.`);
  }

  const fileExt = file.name.split('.').pop().toLowerCase();
  const docId = crypto.randomUUID();
  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const storagePath = `${user.id}/${docId}-${safeName}`;

  // 1. Upload to Supabase Private Storage Bucket (isolated by user.id)
  const { error: uploadError } = await supabase.storage
    .from('myvault_documents')
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) {
    console.error('Storage upload error:', uploadError);
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  // 2. Insert metadata record in documents table
  const { data: docRecord, error: dbError } = await supabase
    .from('documents')
    .insert([{
      id: docId,
      user_id: user.id,
      folder_id: folderId === 'root' ? null : folderId,
      category,
      name: file.name,
      original_name: file.name,
      file_path: storagePath,
      file_size: file.size,
      mime_type: file.type || 'application/octet-stream',
      file_ext: fileExt,
      description,
      tags: Array.isArray(tags) ? tags : [],
      is_favorite: false,
      is_recycle_bin: false
    }])
    .select()
    .single();

  if (dbError) {
    console.error('DB record error:', dbError);
    // Cleanup orphaned storage object if metadata insert fails
    await supabase.storage.from('myvault_documents').remove([storagePath]);
    throw new Error(`Failed to save document metadata: ${dbError.message}`);
  }

  // Record notification & activity
  await createNotification(user.id, 'Document Uploaded', `Successfully uploaded "${file.name}" to cloud locker.`, 'success');
  await recordActivity('Document Upload', `Uploaded file: ${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`);

  return docRecord;
}

export async function getDocumentPreviewUrl(filePath) {
  const { data, error } = await supabase.storage
    .from('myvault_documents')
    .createSignedUrl(filePath, 3600);

  if (error) throw error;
  return data.signedUrl;
}

export async function getDocumentDownloadUrl(filePath, originalName) {
  const { data, error } = await supabase.storage
    .from('myvault_documents')
    .createSignedUrl(filePath, 3600, {
      download: originalName || true
    });

  if (error) throw error;
  return data.signedUrl;
}

export async function updateDocument(documentId, updates) {
  const { data, error } = await supabase
    .from('documents')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', documentId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function toggleFavorite(documentId, currentStatus) {
  const { data, error } = await supabase
    .from('documents')
    .update({ is_favorite: !currentStatus })
    .eq('id', documentId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function moveToTrash(documentId) {
  const { data, error } = await supabase
    .from('documents')
    .update({ is_recycle_bin: true, deleted_at: new Date().toISOString() })
    .eq('id', documentId)
    .select()
    .single();

  if (error) throw error;
  await recordActivity('Recycle Bin', `Moved "${data.name}" to Recycle Bin`);
  return data;
}

export async function restoreFromTrash(documentId) {
  const { data, error } = await supabase
    .from('documents')
    .update({ is_recycle_bin: false, deleted_at: null })
    .eq('id', documentId)
    .select()
    .single();

  if (error) throw error;
  await recordActivity('Restore', `Restored "${data.name}" from Recycle Bin`);
  return data;
}

export async function permanentDelete(documentId, filePath) {
  if (filePath) {
    await supabase.storage
      .from('myvault_documents')
      .remove([filePath]);
  }

  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', documentId);

  if (error) throw error;
  await recordActivity('Permanent Delete', 'Permanently deleted a document');
}

export async function emptyTrash() {
  const { data: trashedDocs } = await supabase
    .from('documents')
    .select('id, file_path')
    .eq('is_recycle_bin', true);

  if (trashedDocs && trashedDocs.length > 0) {
    const paths = trashedDocs.map(d => d.file_path).filter(Boolean);
    if (paths.length > 0) {
      await supabase.storage.from('myvault_documents').remove(paths);
    }
    await supabase.from('documents').delete().eq('is_recycle_bin', true);
  }
}

// ==========================================
// SECURE SHARING SERVICES
// ==========================================

export async function createShareLink({ documentId, expiresInDays = 7, permission = 'view', password = null }) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Not authenticated');

  const token = crypto.randomUUID().replace(/-/g, '') + Date.now().toString(36);
  let expiresAt = null;
  if (expiresInDays) {
    const d = new Date();
    d.setDate(d.getDate() + parseInt(expiresInDays));
    expiresAt = d.toISOString();
  }

  const { data, error } = await supabase
    .from('shared_links')
    .insert([{
      document_id: documentId,
      user_id: user.id,
      token,
      permission,
      expires_at: expiresAt,
      password_hash: password || null
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getMyShares() {
  const user = await getCurrentUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('shared_links')
    .select('*, documents(name, file_size, file_ext, mime_type)')
    .eq('user_id', user.id)
    .eq('is_revoked', false)
    .order('created_at', { ascending: false });

  if (error) return [];
  return data || [];
}

export async function revokeShareLink(shareId) {
  const { error } = await supabase
    .from('shared_links')
    .update({ is_revoked: true })
    .eq('id', shareId);

  if (error) throw error;
}

// ==========================================
// NOTIFICATIONS & ACTIVITY
// ==========================================

export async function getNotifications() {
  const user = await getCurrentUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(30);

  if (error) return [];
  return data || [];
}

export async function createNotification(userId, title, message, type = 'info') {
  if (!userId) return;
  await supabase
    .from('notifications')
    .insert([{
      user_id: userId,
      title,
      message,
      type
    }]);
}

export async function markNotificationRead(id) {
  await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id);
}

export async function markAllNotificationsRead() {
  const user = await getCurrentUser();
  if (user) {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id);
  }
}

export async function getActivityLogs() {
  const user = await getCurrentUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(25);

  if (error) return [];
  return data || [];
}

export async function recordActivity(action, details = '') {
  try {
    const user = await getCurrentUser();
    if (user) {
      await supabase
        .from('activity_logs')
        .insert([{
          user_id: user.id,
          action,
          details
        }]);
    }
  } catch (e) {
    console.warn('Failed to record activity log:', e);
  }
}

// ==========================================
// CONTACT ENQUIRIES & ADMIN SERVICES
// ==========================================

export async function submitContactEnquiry({ name, email, message }) {
  const trimmedName = (name || '').trim();
  const trimmedEmail = (email || '').trim();
  const trimmedMessage = (message || '').trim();

  if (!trimmedName || !trimmedEmail || !trimmedMessage) {
    throw new Error('Please complete your name, email address, and message.');
  }

  let currentUserId = null;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user && session.user.email !== 'demo@myvault.com') {
      currentUserId = session.user.id;
    }
  } catch {
    currentUserId = null;
  }

  const { error } = await supabase
    .from('contact_enquiries')
    .insert([{
      user_id: currentUserId,
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage,
      status: 'new',
      admin_notes: ''
    }]);

  if (error) {
    throw new Error(error.message || 'Could not submit your enquiry. Please try again.');
  }
}

export async function getAdminUserSummaries() {
  const { data, error } = await supabase.rpc('get_admin_user_summaries');
  if (error) throw error;
  return data || [];
}

export async function getContactEnquiries() {
  const { data, error } = await supabase
    .from('contact_enquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function updateContactEnquiry(id, { status, adminNotes }) {
  const updates = {};
  if (status !== undefined) updates.status = status;
  if (adminNotes !== undefined) updates.admin_notes = adminNotes;

  const { data, error } = await supabase
    .from('contact_enquiries')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteContactEnquiry(id) {
  const { error } = await supabase
    .from('contact_enquiries')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// ==========================================
// LOGGED-IN USER SUPPORT TICKETS SERVICES
// ==========================================

export const SUPPORT_TICKET_CATEGORIES = [
  'Upload / Download Issue',
  'Storage & Quota',
  'Account & Login',
  'Folder / Sharing',
  'Security & Privacy',
  'Bug Report',
  'Feature Request',
  'Other'
];

export async function getMySupportTickets() {
  const user = await ensureAuth();
  if (!user) return [];

  const { data, error } = await supabase
    .from('support_tickets')
    .select('*, ticket_replies(id, user_id, sender_role, message, created_at)')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (error) {
    console.warn('getMySupportTickets error:', error);
    return [];
  }

  return (data || []).map((t) => ({
    ...t,
    ticket_replies: [...(t.ticket_replies || [])].sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    )
  }));
}

export async function createSupportTicket({
  subject,
  category,
  priority = 'medium',
  description
}) {
  const user = await ensureAuth();
  if (!user) throw new Error('Please sign in to raise a support ticket.');

  const cleanSubject = (subject || '').trim();
  const cleanDescription = (description || '').trim();
  if (!cleanSubject || !cleanDescription) {
    throw new Error('Please enter both a subject and detailed description.');
  }

  const { data, error } = await supabase
    .from('support_tickets')
    .insert([{
      user_id: user.id,
      subject: cleanSubject,
      category: SUPPORT_TICKET_CATEGORIES.includes(category) ? category : 'Other',
      priority,
      status: 'open',
      description: cleanDescription
    }])
    .select('*, ticket_replies(id, user_id, sender_role, message, created_at)')
    .single();

  if (error) throw error;

  await recordActivity('Support Ticket Raised', `Ticket ${data.ticket_number}: ${cleanSubject}`);
  await createNotification(
    user.id,
    `Ticket ${data.ticket_number} Submitted`,
    `Your "${category}" support request has been logged.`,
    'info'
  );

  return data;
}

export async function addSupportTicketReply({ ticketId, message, senderRole = 'user' }) {
  const user = await ensureAuth();
  if (!user) throw new Error('Please sign in to reply to support tickets.');

  const cleanMessage = (message || '').trim();
  if (!cleanMessage) throw new Error('Reply message cannot be empty.');

  const { data, error } = await supabase
    .from('ticket_replies')
    .insert([{
      ticket_id: ticketId,
      user_id: user.id,
      sender_role: senderRole,
      message: cleanMessage
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateMySupportTicketStatus(ticketId, status) {
  const user = await ensureAuth();
  if (!user) throw new Error('Authentication required.');

  const { data, error } = await supabase
    .from('support_tickets')
    .update({ status })
    .eq('id', ticketId)
    .eq('user_id', user.id)
    .select('*, ticket_replies(id, user_id, sender_role, message, created_at)')
    .single();

  if (error) throw error;
  return data;
}

export async function getAllSupportTicketsAdmin() {
  const { data, error } = await supabase
    .from('support_tickets')
    .select('*, ticket_replies(id, user_id, sender_role, message, created_at)')
    .order('updated_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((t) => ({
    ...t,
    ticket_replies: [...(t.ticket_replies || [])].sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    )
  }));
}

export async function updateAdminTicketStatus(ticketId, status) {
  const { data, error } = await supabase
    .from('support_tickets')
    .update({ status })
    .eq('id', ticketId)
    .select('*, ticket_replies(id, user_id, sender_role, message, created_at)')
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAdminTicket(ticketId) {
  const { error } = await supabase
    .from('support_tickets')
    .delete()
    .eq('id', ticketId);

  if (error) throw error;
}
