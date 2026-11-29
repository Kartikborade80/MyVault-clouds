import React, { useState, useEffect } from 'react';
import {
  FolderPlus,
  Plus,
  Sparkles,
  SlidersHorizontal,
  Folder,
  Trash2,
  HardDrive,
  RefreshCw,
  Eye,
  FileCheck,
  Star,
  Clock,
  Share2,
  Lock,
  Download,
  AlertTriangle,
  AlertCircle,
  X,
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import {
  supabase,
  getCurrentUser,
  getProfile,
  getFolders,
  createFolder,
  deleteFolder,
  getCategories,
  getDocuments,
  getDocumentDownloadUrl,
  toggleFavorite,
  moveToTrash,
  restoreFromTrash,
  permanentDelete,
  emptyTrash,
  signOut,
  getNotifications,
  markAllNotificationsRead,
  getActivityLogs,
  getMySupportTickets
} from './supabaseClient';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import InfoDrawer from './components/InfoDrawer';
import FolderCard from './components/FolderCard';
import DocumentList from './components/DocumentList';
import DocumentPreviewModal from './components/DocumentPreviewModal';
import UploadModal from './components/UploadModal';
import ShareModal from './components/ShareModal';
import AuthModal from './components/AuthModal';
import ProfileModal from './components/ProfileModal';
import AdminModal from './components/AdminModal';
import SupportModal from './components/SupportModal';
import PublicHome from './components/PublicHome';
import vaultIcon3D from './assets/vault-3d-icon.png';
import cloudStorage3D from './assets/cloud-storage-3d.png';
import securityShield3D from './assets/security-shield-3d.png';

export default function App() {
  // App Page: 'home' (public marketing homepage) | 'dashboard' (private locker) | 'share' (public share)
  const [currentAppPage, setCurrentAppPage] = useState(() => {
    const path = window.location.pathname;
    if (path.startsWith('/share/')) return 'share';
    if (path === '/dashboard') return 'dashboard';
    return 'home';
  });

  // Auth state
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('myvault_active_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.email === 'demo@myvault.com') {
          localStorage.removeItem('myvault_active_user');
          return null;
        }
        return parsed;
      }
      return null;
    } catch (e) {
      return null;
    }
  });
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login');
  const [authModalError, setAuthModalError] = useState(null);

  // App Navigation & Views
  const [currentView, setCurrentView] = useState('dashboard');
  const [activeFolderId, setActiveFolderId] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [isInfoOpen, setIsInfoOpen] = useState(true);

  // Data state
  const [folders, setFolders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');
  const [selectedFormatFilter, setSelectedFormatFilter] = useState('');
  const [sortOption, setSortOption] = useState('newest');
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  // Modals
  const [previewDocument, setPreviewDocument] = useState(null);
  const [shareDocument, setShareDocument] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [newFolderModalOpen, setNewFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderLoading, setNewFolderLoading] = useState(false);
  const [newFolderError, setNewFolderError] = useState(null);
  const [notificationsModalOpen, setNotificationsModalOpen] = useState(false);
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [openTicketsCount, setOpenTicketsCount] = useState(0);

  // Notifications & Activity
  const [notifications, setNotifications] = useState([]);
  const [activities, setActivities] = useState([]);

  // Check public share path
  const [publicShareToken, setPublicShareToken] = useState(null);
  const [publicShareData, setPublicShareData] = useState(null);
  const [publicPassword, setPublicPassword] = useState('');
  const [publicUnlocked, setPublicUnlocked] = useState(false);
  const [publicError, setPublicError] = useState(null);

  useEffect(() => {
    // Check if accessing shared link
    const path = window.location.pathname;
    if (path.startsWith('/share/')) {
      const token = path.replace('/share/', '').trim();
      if (token) {
        setPublicShareToken(token);
        loadPublicShare(token);
        return;
      }
    }

    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const oauthError =
      searchParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error_description') ||
      hashParams.get('error');
    const isOAuthCallback = searchParams.has('code') || hashParams.has('access_token');

    if (oauthError) {
      setAuthModalError(oauthError);
      setAuthModalTab('login');
      setAuthModalOpen(true);
      window.history.replaceState({}, '', path === '/dashboard' ? '/' : path);
    }

    // Initialize Supabase Auth Session
    async function initAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && session.user.email !== 'demo@myvault.com') {
          localStorage.setItem('myvault_active_user', JSON.stringify(session.user));
          setUser(session.user);
          const prof = await getProfile(session.user.id);
          if (prof) setProfile(prof);
          if (window.location.pathname === '/dashboard' || isOAuthCallback) {
            setCurrentAppPage('dashboard');
            if (isOAuthCallback) {
              window.history.replaceState({}, '', '/');
            }
          }
        } else {
          // Purge demo account session if present
          if (session?.user?.email === 'demo@myvault.com') {
            await supabase.auth.signOut();
          }
          localStorage.removeItem('myvault_active_user');
          setUser(null);
          setProfile(null);
          if (window.location.pathname === '/dashboard') {
            setCurrentAppPage('home');
            setAuthModalTab('login');
            setAuthModalOpen(true);
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
      } finally {
        setAuthLoading(false);
      }
    }

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user && session.user.email !== 'demo@myvault.com') {
        localStorage.setItem('myvault_active_user', JSON.stringify(session.user));
        setUser(session.user);
        const prof = await getProfile(session.user.id);
        setProfile(prof);
        if (event === 'SIGNED_IN') {
          setAuthModalError(null);
          setAuthModalOpen(false);
          setCurrentAppPage('dashboard');
          if (window.location.search.includes('code=') || window.location.hash.includes('access_token=')) {
            window.history.replaceState({}, '', '/');
          }
        }
      } else if (event === 'SIGNED_OUT') {
        localStorage.removeItem('myvault_active_user');
        setUser(null);
        setProfile(null);
        setOpenTicketsCount(0);
        setSupportModalOpen(false);
        setCurrentAppPage('home');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Redirect unauthenticated users away from protected dashboard view
  useEffect(() => {
    if (!authLoading && currentAppPage === 'dashboard' && !user) {
      setCurrentAppPage('home');
      setAuthModalTab('login');
      setAuthModalOpen(true);
    }
  }, [authLoading, currentAppPage, user]);

  // Fetch data whenever user, currentView, or activeFolderId changes
  useEffect(() => {
    loadUserData();
  }, [user, currentView, activeFolderId, sortOption, selectedCategoryFilter, selectedFormatFilter, searchQuery]);

  async function loadUserData() {
    if (!user) {
      setFolders([
        { id: 'preview-1', name: 'Identity Documents', color: '#4CAF4F', file_count: 0 },
        { id: 'preview-2', name: 'Financial Records', color: '#2E7D32', file_count: 0 },
        { id: 'preview-3', name: 'Work & Projects', color: '#10B981', file_count: 0 },
        { id: 'preview-4', name: 'Personal Vault', color: '#3B82F6', file_count: 0 }
      ]);
      setCategories([
        { id: 'c1', name: 'Identity Documents' },
        { id: 'c2', name: 'Financial Records' },
        { id: 'c3', name: 'Work & Projects' },
        { id: 'c4', name: 'Personal Vault' }
      ]);
      setDocuments([]);
      setSelectedDocument(null);
      setNotifications([]);
      setActivities([]);
      setOpenTicketsCount(0);
      setSupportModalOpen(false);
      return;
    }

    setLoadingDocs(true);
    try {
      // 1. Load folders
      const fList = await getFolders();
      setFolders(fList);

      // 2. Load categories
      const cList = await getCategories();
      setCategories(cList);

      // 3. Load documents according to view
      const docs = await getDocuments({
        folderId: currentView === 'documents' ? activeFolderId : undefined,
        category: selectedCategoryFilter || (currentView === 'categories' ? undefined : undefined),
        search: searchQuery,
        format: selectedFormatFilter,
        isFavorite: currentView === 'favorites',
        recycleBin: currentView === 'trash',
        sort: sortOption
      });

      setDocuments(docs);
      if (docs.length > 0 && !selectedDocument) {
        setSelectedDocument(docs[0]);
      }

      // 4. Load notifications, activities & open support ticket badge count
      const [notifs, acts, tickets] = await Promise.all([
        getNotifications(),
        getActivityLogs(),
        getMySupportTickets()
      ]);
      setNotifications(notifs);
      setActivities(acts);
      setOpenTicketsCount(
        tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length
      );
    } catch (err) {
      console.error('Failed to load user data:', err);
    } finally {
      setLoadingDocs(false);
    }
  }

  // Handle Public Share Link Load
  async function loadPublicShare(token) {
    try {
      const { data, error } = await supabase
        .from('shared_links')
        .select('*, documents(*)')
        .eq('token', token)
        .eq('is_revoked', false)
        .single();

      if (error || !data) {
        setPublicError('This link is invalid, expired, or has been revoked by the owner.');
        return;
      }

      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        setPublicError('This shared link has expired.');
        return;
      }

      setPublicShareData(data);
      if (!data.password_hash) {
        setPublicUnlocked(true);
      }
    } catch (e) {
      setPublicError('Failed to load shared document');
    } finally {
      setAuthLoading(false);
    }
  }

  const handleUnlockPublicShare = (e) => {
    e.preventDefault();
    if (publicShareData?.password_hash) {
      if (publicPassword === publicShareData.password_hash) {
        setPublicUnlocked(true);
        setPublicError(null);
      } else {
        setPublicError('Incorrect password entered.');
      }
    }
  };

  // Storage Stats Calculation (Enforces 1 GB = 1,073,741,824 bytes per individual user)
  const calculateStorageStats = () => {
    const quota = profile?.storage_quota || 1073741824; // 1 GB
    const usedBytes = documents.reduce((sum, d) => sum + (d.file_size || 0), 0);
    const availableBytes = Math.max(0, quota - usedBytes);
    const percentage = quota > 0 ? ((usedBytes / quota) * 100).toFixed(1) : 0;

    const typeBreakdown = {
      Documents: { size: 0, count: 0 },
      Images: { size: 0, count: 0 },
      Spreadsheets: { size: 0, count: 0 },
      Archives: { size: 0, count: 0 },
      Other: { size: 0, count: 0 }
    };

    const docExts = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'md'];
    const imgExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'];
    const sheetExts = ['xls', 'xlsx', 'csv'];
    const archExts = ['zip', 'rar', '7z', 'tar', 'gz'];

    documents.forEach((d) => {
      const ext = (d.file_ext || '').toLowerCase();
      if (docExts.includes(ext)) {
        typeBreakdown.Documents.size += d.file_size;
        typeBreakdown.Documents.count++;
      } else if (imgExts.includes(ext)) {
        typeBreakdown.Images.size += d.file_size;
        typeBreakdown.Images.count++;
      } else if (sheetExts.includes(ext)) {
        typeBreakdown.Spreadsheets.size += d.file_size;
        typeBreakdown.Spreadsheets.count++;
      } else if (archExts.includes(ext)) {
        typeBreakdown.Archives.size += d.file_size;
        typeBreakdown.Archives.count++;
      } else {
        typeBreakdown.Other.size += d.file_size;
        typeBreakdown.Other.count++;
      }
    });

    return {
      quota,
      used: usedBytes,
      available: availableBytes,
      percentage: parseFloat(percentage),
      typeBreakdown
    };
  };

  const storageStats = calculateStorageStats();

  // Create Folder Handler
  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    try {
      setNewFolderLoading(true);
      setNewFolderError(null);
      const colors = ['#4CAF4F', '#2E7D32', '#10B981', '#3B82F6', '#6366F1', '#EC4899'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      await createFolder({ name: newFolderName.trim(), color: randomColor });
      setNewFolderName('');
      setNewFolderModalOpen(false);
      await loadUserData();
    } catch (err) {
      console.error('Failed to create folder:', err);
      setNewFolderError(err.message || 'Failed to create folder. Please try again.');
    } finally {
      setNewFolderLoading(false);
    }
  };

  // Document Operations
  const handleDownload = async (doc) => {
    try {
      const downloadUrl = await getDocumentDownloadUrl(doc.file_path, doc.original_name || doc.name);
      const link = window.document.createElement('a');
      link.href = downloadUrl;
      link.download = doc.original_name || doc.name;
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
    } catch (err) {
      console.error('Download failed:', err);
      alert('Could not download file. Please check connection and permissions.');
    }
  };

  const handleToggleFavorite = async (doc) => {
    try {
      await toggleFavorite(doc.id, doc.is_favorite);
      loadUserData();
    } catch (e) {
      console.error('Favorite toggle failed', e);
    }
  };

  const handleTrash = async (doc) => {
    try {
      await moveToTrash(doc.id);
      loadUserData();
    } catch (e) {
      console.error('Trash move failed', e);
    }
  };

  const handleRestore = async (doc) => {
    try {
      await restoreFromTrash(doc.id);
      loadUserData();
    } catch (e) {
      console.error('Restore failed', e);
    }
  };

  const handlePermanentDelete = async (doc) => {
    if (window.confirm(`Permanently delete "${doc.name}"? This action cannot be undone.`)) {
      try {
        await permanentDelete(doc.id, doc.file_path);
        loadUserData();
      } catch (e) {
        console.error('Delete failed', e);
      }
    }
  };

  const handleEmptyTrash = async () => {
    if (window.confirm('Empty entire Recycle Bin? All deleted documents will be permanently destroyed.')) {
      try {
        await emptyTrash();
        loadUserData();
      } catch (e) {
        console.error('Empty trash failed', e);
      }
    }
  };

  // If viewing a public share link
  if (publicShareToken) {
    const doc = publicShareData?.documents;
    return (
      <div className="min-h-screen bg-[#f6f8fb] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-slate-100 p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">MyVault Secure Sharing</h2>
          <p className="text-xs text-slate-400 mt-1">Shared encrypted document from MyVault cloud locker</p>

          {publicError ? (
            <div className="mt-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs flex items-center gap-2 text-left">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span>{publicError}</span>
            </div>
          ) : !publicUnlocked ? (
            <form onSubmit={handleUnlockPublicShare} className="mt-6 space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <Lock className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                <p className="text-xs text-slate-600 font-medium">This document is protected with a password.</p>
              </div>
              <input
                type="password"
                required
                value={publicPassword}
                onChange={(e) => setPublicPassword(e.target.value)}
                placeholder="Enter document password"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 text-white rounded-full text-xs font-bold hover:bg-slate-800"
              >
                Unlock Document
              </button>
            </form>
          ) : doc ? (
            <div className="mt-6 space-y-4 text-left">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <h3 className="font-bold text-sm text-slate-800 break-all">{doc.name}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Size: {(doc.file_size / (1024 * 1024)).toFixed(2)} MB • Format: {doc.file_ext.toUpperCase()}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">Permission: {publicShareData.permission}</p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setPreviewDocument(doc)}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview File</span>
                </button>
                {publicShareData.permission === 'download' && (
                  <button
                    onClick={() => handleDownload(doc)}
                    className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {previewDocument && (
          <DocumentPreviewModal
            document={previewDocument}
            onClose={() => setPreviewDocument(null)}
            onDownload={handleDownload}
          />
        )}
      </div>
    );
  }

  // Loading Screen
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f6f8fb] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-slate-900 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Connecting to MyVault Secure Cloud...</p>
        </div>
      </div>
    );
  }

  // 1. PUBLIC HOMEPAGE (Before Login or when exploring public site)
  if (currentAppPage === 'home') {
    return (
      <>
        <PublicHome
          user={user}
          onLogin={() => {
            setAuthModalTab('login');
            setAuthModalOpen(true);
          }}
          onSignUp={() => {
            setAuthModalTab('register');
            setAuthModalOpen(true);
          }}
          onGoToDashboard={() => {
            if (!user) {
              setAuthModalTab('login');
              setAuthModalOpen(true);
              return;
            }
            setCurrentAppPage('dashboard');
          }}
        />

        {/* Authentication Modal */}
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => {
            setAuthModalOpen(false);
            setAuthModalError(null);
          }}
          initialTab={authModalTab}
          initialError={authModalError}
          onAuthSuccess={async (newUser) => {
            setAuthModalError(null);
            setUser(newUser);
            const prof = await getProfile(newUser.id);
            setProfile(prof);
            setAuthModalOpen(false);
            setCurrentAppPage('dashboard');
            await loadUserData();
          }}
        />
      </>
    );
  }

  // 2. PROTECTED DASHBOARD CHECK: Handled by useEffect above when logged out
  if (currentAppPage === 'dashboard' && !user) {
    return null;
  }

  // Find active folder details
  const activeFolder = folders.find((f) => f.id === activeFolderId);

  // Compute Breadcrumbs matching reference
  const breadcrumbs = [{ label: 'Projects', onClick: () => setCurrentView('dashboard') }];
  if (currentView === 'documents') {
    if (activeFolder) {
      breadcrumbs.push({ label: activeFolder.name, onClick: () => {} });
    } else {
      breadcrumbs.push({ label: 'All Documents', onClick: () => {} });
    }
  } else if (currentView === 'categories') {
    breadcrumbs.push({ label: 'Categories', onClick: () => {} });
  } else if (currentView === 'favorites') {
    breadcrumbs.push({ label: 'Favorites', onClick: () => {} });
  } else if (currentView === 'recent') {
    breadcrumbs.push({ label: 'Recent Files', onClick: () => {} });
  } else if (currentView === 'shared') {
    breadcrumbs.push({ label: 'Shared Documents', onClick: () => {} });
  } else if (currentView === 'trash') {
    breadcrumbs.push({ label: 'Recycle Bin', onClick: () => {} });
  } else if (currentView === 'storage') {
    breadcrumbs.push({ label: 'Storage Management', onClick: () => {} });
  }

  const unreadNotifCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="flex min-h-screen bg-[#f6f8fb] text-slate-800">
      {/* 1. Left Sidebar Navigation */}
      <Sidebar
        currentView={currentView}
        setCurrentView={(view) => {
          setCurrentView(view);
          setActiveFolderId(null);
        }}
        folders={folders}
        activeFolderId={activeFolderId}
        setActiveFolderId={setActiveFolderId}
        user={user}
        profile={profile}
        unreadNotificationsCount={unreadNotifCount}
        openTicketsCount={openTicketsCount}
        onOpenSupport={() => {
          if (user) setSupportModalOpen(true);
        }}
        onOpenNotifications={() => {
          if (!user) {
            setAuthModalTab('login');
            setAuthModalOpen(true);
            return;
          }
          setNotificationsModalOpen(true);
        }}
        onOpenProfile={() => {
          if (!user) {
            setAuthModalTab('login');
            setAuthModalOpen(true);
            return;
          }
          setProfileModalOpen(true);
        }}
        onOpenSettings={() => {
          if (!user) {
            setAuthModalTab('login');
            setAuthModalOpen(true);
            return;
          }
          setProfileModalOpen(true);
        }}
        onOpenNewFolder={() => {
          if (!user) {
            setAuthModalTab('login');
            setAuthModalOpen(true);
            return;
          }
          setNewFolderModalOpen(true);
        }}
        onLogin={() => {
          setAuthModalTab('login');
          setAuthModalOpen(true);
        }}
        onRegister={() => {
          setAuthModalTab('register');
          setAuthModalOpen(true);
        }}
        onGoToHome={() => setCurrentAppPage('home')}
        onLogout={async () => {
          await signOut();
          setUser(null);
          setProfile(null);
          setFolders([]);
          setDocuments([]);
          setSelectedDocument(null);
          setNotifications([]);
          setActivities([]);
          setOpenTicketsCount(0);
          setSupportModalOpen(false);
          setCurrentAppPage('home');
        }}
      />

      {/* 2. Center Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Header with Breadcrumbs, Search, Filter, Upload Button */}
        <Header
          user={user}
          openTicketsCount={openTicketsCount}
          onOpenSupport={() => {
            if (user) setSupportModalOpen(true);
          }}
          breadcrumbs={breadcrumbs}
          title={
            currentView === 'dashboard'
              ? 'Dashboard'
              : currentView === 'documents'
              ? activeFolder ? activeFolder.name : 'All Documents'
              : currentView === 'categories'
              ? 'Categories'
              : currentView === 'favorites'
              ? 'Favorites'
              : currentView === 'recent'
              ? 'Recent Files'
              : currentView === 'shared'
              ? 'Shared Links'
              : currentView === 'trash'
              ? 'Recycle Bin'
              : 'Storage'
          }
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenFilter={() => setFilterModalOpen(true)}
          onOpenUpload={() => {
            if (!user) {
              setAuthModalTab('login');
              setAuthModalOpen(true);
              return;
            }
            setUploadModalOpen(true);
          }}
          onOpenNewFolder={() => {
            if (!user) {
              setAuthModalTab('login');
              setAuthModalOpen(true);
              return;
            }
            setNewFolderModalOpen(true);
          }}
          onLogin={() => {
            setAuthModalTab('login');
            setAuthModalOpen(true);
          }}
          onRegister={() => {
            setAuthModalTab('register');
            setAuthModalOpen(true);
          }}
          onShareFolder={() => {
            if (selectedDocument) setShareDocument(selectedDocument);
          }}
          viewMode={viewMode}
          setViewMode={setViewMode}
          onBack={() => {
            if (activeFolderId) setActiveFolderId(null);
            else setCurrentView('dashboard');
          }}
        />

        {/* Content Body */}
        <div className="px-8 pb-12 flex-1">
          {/* Recycle Bin Top Banner if in Trash */}
          {currentView === 'trash' && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trash2 className="w-5 h-5 text-amber-600" />
                <div>
                  <h4 className="text-xs font-bold text-amber-900">Recycle Bin</h4>
                  <p className="text-[11px] text-amber-700">
                    Deleted documents are safely stored here. You can restore them anytime or purge to permanently delete.
                  </p>
                </div>
              </div>
              {documents.length > 0 && (
                <button
                  onClick={handleEmptyTrash}
                  className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-semibold"
                >
                  Empty Recycle Bin
                </button>
              )}
            </div>
          )}

          {/* Nexcent-Inspired Hero Showcase on Dashboard */}
          {currentView === 'dashboard' && (
            <div className="mb-8">
              {/* Guest Welcome Banner if not logged in */}
              {!user && (
                <div className="mb-6 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#E8F5E9] via-white to-emerald-50/50 border border-[#C8E6C9] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-[#C8E6C9] flex items-center justify-center p-2 flex-shrink-0">
                      <img src={vaultIcon3D} alt="MyVault" className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#263238]">Welcome to MyVault Cloud Locker</h3>
                      <p className="text-xs text-[#717171] mt-0.5 font-semibold">
                        Get 1 GB free encrypted cloud storage. Sign in or create a free account to upload and organize documents.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 w-full sm:w-auto flex-shrink-0">
                    <button
                      onClick={() => {
                        setAuthModalTab('login');
                        setAuthModalOpen(true);
                      }}
                      className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold text-[#263238] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-2xs"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => {
                        setAuthModalTab('register');
                        setAuthModalOpen(true);
                      }}
                      className="flex-1 sm:flex-none px-5 py-2 text-xs font-extrabold text-white bg-[#4CAF4F] hover:bg-[#388E3C] rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <span>Create Account</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Main Hero Banner with Dual-Tone Heading */}
              <div className="p-8 sm:p-10 rounded-2xl bg-[#F5F7FA] border border-slate-200/80 shadow-2xs relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="relative z-10 max-w-xl">
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#263238] tracking-tight leading-tight">
                    Secure document locker <br />
                    <span className="text-[#4CAF4F]">accessible anywhere</span>
                  </h2>
                  <p className="text-base text-[#717171] mt-3 font-medium leading-relaxed max-w-md">
                    Store, organize, preview, and share your important personal documents with enterprise-grade Supabase cloud encryption.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3.5">
                    {!user ? (
                      <>
                        <button
                          onClick={() => {
                            setAuthModalTab('register');
                            setAuthModalOpen(true);
                          }}
                          className="px-7 py-3 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-lg text-sm font-extrabold transition-all shadow-sm hover:shadow-md flex items-center gap-2 active:scale-95"
                        >
                          <span>Register Free (1 GB)</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => {
                            setAuthModalTab('login');
                            setAuthModalOpen(true);
                          }}
                          className="px-6 py-3 bg-white hover:bg-slate-50 text-[#4D4D4D] hover:text-[#263238] rounded-lg text-sm font-bold transition-all border border-slate-200 shadow-2xs"
                        >
                          <span>Sign In</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => setUploadModalOpen(true)}
                          className="px-7 py-3 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-lg text-sm font-extrabold transition-all shadow-sm hover:shadow-md flex items-center gap-2 active:scale-95"
                        >
                          <span>Upload Document</span>
                          <Plus className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setNewFolderModalOpen(true)}
                          className="px-6 py-3 bg-white hover:bg-slate-50 text-[#4D4D4D] hover:text-[#263238] rounded-lg text-sm font-bold transition-all border border-slate-200 shadow-2xs"
                        >
                          <span>New Folder</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* 3D Isometric Visual Container */}
                <div className="relative z-10 flex items-center justify-center flex-shrink-0">
                  <div className="w-44 h-44 sm:w-56 sm:h-56 rounded-2xl bg-white border border-slate-200/80 p-3.5 shadow-md flex items-center justify-center transform hover:scale-105 transition-transform duration-300">
                    <img
                      src={cloudStorage3D}
                      alt="3D Cloud Vault"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>

              {/* Nexcent-Inspired 3-Card Category Feature Section */}
              <div className="mt-8">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-extrabold text-[#263238] tracking-tight">
                    Manage your entire document vault in a single system
                  </h3>
                  <p className="text-sm text-[#717171] mt-1.5 font-medium">
                    What documents would you like to access today?
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div
                    onClick={() => {
                      setCurrentView('categories');
                      setSelectedCategoryFilter('Identity Documents');
                    }}
                    className="box-nexcent p-7 text-center cursor-pointer hover:border-[#4CAF4F] transition-all"
                  >
                    <div className="icon-box-nexcent mx-auto mb-4">
                      <FileCheck className="w-7 h-7 text-[#4CAF4F]" />
                    </div>
                    <h4 className="text-lg font-bold text-[#263238]">Identity Documents</h4>
                    <p className="text-sm text-[#717171] mt-2 leading-relaxed">
                      Passports, National ID cards, driving licenses, and residency permits.
                    </p>
                  </div>

                  <div
                    onClick={() => {
                      setCurrentView('categories');
                      setSelectedCategoryFilter('Banking and Financial Documents');
                    }}
                    className="box-nexcent p-7 text-center cursor-pointer hover:border-[#4CAF4F] transition-all"
                  >
                    <div className="icon-box-nexcent mx-auto mb-4">
                      <HardDrive className="w-7 h-7 text-[#4CAF4F]" />
                    </div>
                    <h4 className="text-lg font-bold text-[#263238]">Financial Records</h4>
                    <p className="text-sm text-[#717171] mt-2 leading-relaxed">
                      Tax returns, bank statements, investment proofs, and insurance policies.
                    </p>
                  </div>

                  <div
                    onClick={() => {
                      setCurrentView('categories');
                      setSelectedCategoryFilter('Work Documents');
                    }}
                    className="box-nexcent p-7 text-center cursor-pointer hover:border-[#4CAF4F] transition-all"
                  >
                    <div className="icon-box-nexcent mx-auto mb-4">
                      <Folder className="w-7 h-7 text-[#4CAF4F]" />
                    </div>
                    <h4 className="text-lg font-bold text-[#263238]">Work & Education</h4>
                    <p className="text-sm text-[#717171] mt-2 leading-relaxed">
                      University degrees, employment contracts, certifications, and portfolio files.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Folder Grid Section (inspired by reference image) */}
          {(currentView === 'dashboard' || (currentView === 'documents' && !activeFolderId)) && folders.length > 0 && (
            <div className="mb-10">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-extrabold text-[#263238]">Folders</h3>
                <button
                  onClick={() => setNewFolderModalOpen(true)}
                  className="text-sm text-[#4CAF4F] hover:text-[#388E3C] font-bold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Folder</span>
                </button>
              </div>

              {/* 3D Glassmorphic Folder Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {folders.map((folder, index) => {
                  const isActive = activeFolderId === folder.id || (index === 1 && !activeFolderId && currentView === 'dashboard');
                  return (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      isActive={isActive}
                      previewNote="Documents safely encrypted in Supabase cloud locker"
                      onClick={() => {
                        setCurrentView('documents');
                        setActiveFolderId(folder.id);
                      }}
                      onMenuClick={(f) => {
                        if (window.confirm(`Delete folder "${f.name}"? Contained documents will be moved to root.`)) {
                          deleteFolder(f.id).then(() => loadUserData());
                        }
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Documents Section */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-extrabold text-[#263238]">
                {currentView === 'trash' ? 'Deleted Items' : 'Documents'}
                <span className="text-sm text-[#717171] font-semibold ml-2.5">
                  ({documents.length} {documents.length === 1 ? 'file' : 'files'})
                </span>
              </h3>

              {selectedCategoryFilter && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">Filter:</span>
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 border border-blue-200 rounded-full text-xs font-semibold flex items-center gap-1.5">
                    <span>{selectedCategoryFilter}</span>
                    <button onClick={() => setSelectedCategoryFilter('')} className="hover:text-blue-800">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                </div>
              )}
            </div>

            {loadingDocs ? (
              <div className="py-16 text-center text-xs text-slate-400">Loading documents...</div>
            ) : (
              <DocumentList
                documents={documents}
                viewMode={viewMode}
                selectedDocumentId={selectedDocument?.id}
                onSelectDocument={(doc) => setSelectedDocument(doc)}
                onPreview={(doc) => setPreviewDocument(doc)}
                onDownload={handleDownload}
                onShare={(doc) => setShareDocument(doc)}
                onToggleFavorite={handleToggleFavorite}
                onTrash={handleTrash}
                onRestore={handleRestore}
                onPermanentDelete={handlePermanentDelete}
                isRecycleBin={currentView === 'trash'}
              />
            )}
          </div>
        </div>
      </main>

      {/* 3. Right Inspector Drawer (matching reference screenshot "Info") */}
      <InfoDrawer
        isOpen={isInfoOpen}
        onToggle={() => setIsInfoOpen(!isInfoOpen)}
        storageStats={storageStats}
        selectedItem={selectedDocument}
        onOpenActivity={() => setActivityModalOpen(true)}
        onOpenFavorites={() => setCurrentView('favorites')}
        onAddTag={() => {
          if (selectedDocument) {
            const tag = window.prompt('Enter new tag for document:');
            if (tag && tag.trim()) {
              const currentTags = selectedDocument.tags || [];
              if (!currentTags.includes(tag.trim())) {
                const newTags = [...currentTags, tag.trim()];
                supabase
                  .from('documents')
                  .update({ tags: newTags })
                  .eq('id', selectedDocument.id)
                  .then(() => loadUserData());
              }
            }
          }
        }}
      />

      {/* MODALS */}

      {/* Authentication Modal (Sign In / Register / Google OAuth) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authModalTab}
        onAuthSuccess={async (newUser) => {
          setUser(newUser);
          const prof = await getProfile(newUser.id);
          setProfile(prof);
          setAuthModalOpen(false);
          await loadUserData();
        }}
      />

      {/* Document In-App Preview Modal */}
      {previewDocument && (
        <DocumentPreviewModal
          document={previewDocument}
          onClose={() => setPreviewDocument(null)}
          onDownload={handleDownload}
        />
      )}

      {/* Upload Modal */}
      <UploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        folders={folders}
        categories={categories}
        currentFolderId={activeFolderId}
        user={user}
        onUploadSuccess={loadUserData}
        onRequireAuth={loadUserData}
      />

      {/* Secure Share Modal */}
      {shareDocument && (
        <ShareModal
          isOpen={Boolean(shareDocument)}
          onClose={() => setShareDocument(null)}
          document={shareDocument}
        />
      )}

      {/* User Profile & Security Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        user={user}
        profile={profile}
        onProfileUpdated={async () => {
          const prof = await getProfile(user.id);
          setProfile(prof);
        }}
      />

      {/* Admin Panel Modal */}
      <AdminModal
        isOpen={profile?.role === 'admin' && (adminModalOpen || currentView === 'admin')}
        onClose={() => {
          setAdminModalOpen(false);
          if (currentView === 'admin') setCurrentView('dashboard');
        }}
      />

      {/* Help & Multi-Issue Support Tickets Modal (Logged-In Users Only) */}
      {user && (
        <>
          <SupportModal
            isOpen={supportModalOpen}
            onClose={() => setSupportModalOpen(false)}
            user={user}
            onTicketsChanged={(list) => {
              setOpenTicketsCount(
                list.filter((t) => t.status === 'open' || t.status === 'in_progress').length
              );
            }}
          />

          {/* Floating Quick Help Icon Button on Logged-In Dashboard */}
          <button
            type="button"
            onClick={() => setSupportModalOpen(true)}
            title="Help & Support Tickets"
            aria-label="Help and Support Tickets"
            className={`fixed bottom-6 z-30 flex items-center gap-2 px-4 py-3 rounded-full bg-[#4CAF4F] hover:bg-[#388E3C] text-white font-extrabold text-xs shadow-lg hover:shadow-xl transition-all active:scale-95 ${
              isInfoOpen ? 'right-6 xl:right-[345px]' : 'right-6'
            }`}
          >
            <HelpCircle className="w-5 h-5" />
            <span className="hidden sm:inline">Help</span>
            {openTicketsCount > 0 && (
              <span className="px-1.5 py-0.5 bg-white text-[#2E7D32] rounded-full text-[10px] font-black leading-none">
                {openTicketsCount}
              </span>
            )}
          </button>
        </>
      )}

      {/* New Folder Modal */}
      {newFolderModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 p-7 animate-slide-up">
            <h3 className="text-lg font-extrabold text-[#263238] tracking-tight mb-1">Create New Folder</h3>
            <p className="text-xs text-[#717171] font-medium mb-5">Organize your personal documents in custom encrypted folders</p>
            
            {newFolderError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{newFolderError}</span>
              </div>
            )}

            <form onSubmit={handleCreateFolder} className="space-y-4">
              <input
                type="text"
                required
                autoFocus
                disabled={newFolderLoading}
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name (e.g. Taxes 2026)"
                className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-[#263238] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
              />
              <div className="flex justify-end items-center gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={newFolderLoading}
                  onClick={() => {
                    setNewFolderModalOpen(false);
                    setNewFolderError(null);
                  }}
                  className="px-4 py-2 text-xs font-bold text-[#717171] hover:text-[#263238] hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={newFolderLoading}
                  className="px-5 py-2.5 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center gap-1.5"
                >
                  {newFolderLoading ? 'Creating...' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      {filterModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-6 animate-scale-up">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-bold text-slate-800">Filter & Sort Documents</h3>
              <button onClick={() => setFilterModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sort By</label>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="name_asc">Name (A-Z)</option>
                  <option value="name_desc">Name (Z-A)</option>
                  <option value="size_desc">Largest file</option>
                  <option value="size_asc">Smallest file</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id || c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Format</label>
                <select
                  value={selectedFormatFilter}
                  onChange={(e) => setSelectedFormatFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                >
                  <option value="">All Formats</option>
                  <option value="pdf">PDF</option>
                  <option value="png">PNG Image</option>
                  <option value="jpg">JPG Image</option>
                  <option value="docx">Word (.docx)</option>
                  <option value="xlsx">Excel (.xlsx)</option>
                  <option value="txt">Text (.txt)</option>
                  <option value="zip">ZIP Archive</option>
                </select>
              </div>

              <div className="pt-4 flex justify-between items-center border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoryFilter('');
                    setSelectedFormatFilter('');
                    setSortOption('newest');
                  }}
                  className="text-slate-500 hover:text-slate-800 font-medium"
                >
                  Reset Filters
                </button>
                <button
                  onClick={() => setFilterModalOpen(false)}
                  className="px-5 py-2 bg-slate-900 text-white rounded-full font-semibold hover:bg-slate-800"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Modal */}
      {notificationsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">Notifications</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={async () => {
                    await markAllNotificationsRead();
                    loadUserData();
                  }}
                  className="text-xs text-blue-600 hover:underline font-medium"
                >
                  Mark all read
                </button>
                <button onClick={() => setNotificationsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 overflow-y-auto space-y-2 flex-1">
              {notifications.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-8">No notifications</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-2xl border text-xs ${
                      n.is_read ? 'bg-white border-slate-100 text-slate-600' : 'bg-blue-50/50 border-blue-100 text-slate-800 font-medium'
                    }`}
                  >
                    <p className="font-bold text-slate-900">{n.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Activity Timeline Modal */}
      {activityModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">Audit & Activity Log</h3>
              <button onClick={() => setActivityModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3 flex-1">
              {activities.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-8">No recorded activity yet</p>
              ) : (
                activities.map((a) => (
                  <div key={a.id} className="flex gap-3 text-xs border-b border-slate-50 pb-2.5">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-slate-800">{a.action}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{a.details}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{new Date(a.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
