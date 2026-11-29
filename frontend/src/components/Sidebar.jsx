import React, { useState } from 'react';
import {
  LayoutDashboard,
  FolderOpen,
  Layers,
  Star,
  Clock,
  Share2,
  Trash2,
  HardDrive,
  Shield,
  Settings,
  Bell,
  LogOut,
  ChevronRight,
  ChevronDown,
  Plus,
  CheckCircle2,
  Globe,
  HelpCircle
} from 'lucide-react';
import vaultIcon3D from '../assets/vault-3d-icon.png';

export default function Sidebar({
  currentView,
  setCurrentView,
  folders = [],
  activeFolderId,
  setActiveFolderId,
  user,
  profile,
  unreadNotificationsCount = 0,
  openTicketsCount = 0,
  onOpenNotifications,
  onOpenSupport,
  onOpenProfile,
  onOpenSettings,
  onOpenNewFolder,
  onLogout,
  onLogin = () => {},
  onRegister = () => {},
  onGoToHome = () => {}
}) {
  const [foldersExpanded, setFoldersExpanded] = useState(true);

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'documents', label: 'My Documents', icon: FolderOpen, hasSubtree: true },
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'recent', label: 'Recent Files', icon: Clock },
    { id: 'shared', label: 'Shared Documents', icon: Share2 },
    { id: 'trash', label: 'Recycle Bin', icon: Trash2 },
    { id: 'storage', label: 'Storage', icon: HardDrive },
  ];

  if (profile?.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: Shield });
  }

  return (
    <aside className="w-68 flex-shrink-0 bg-white border-r border-slate-100 flex flex-col justify-between select-none h-screen sticky top-0 shadow-xs">
      <div className="flex flex-col flex-1 overflow-y-auto px-4 py-6">
        {/* App Logo with Prominent Font Size */}
        <div className="flex items-center justify-between px-2 mb-8">
          <div className="flex items-center gap-3.5 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
            <div className="w-11 h-11 rounded-xl bg-[#E8F5E9] flex items-center justify-center p-1.5 border border-[#C8E6C9] shadow-xs flex-shrink-0">
              <img src={vaultIcon3D} alt="MyVault" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="font-extrabold text-2xl text-[#263238] tracking-tight">My</span>
                <span className="font-extrabold text-2xl text-[#4CAF4F] tracking-tight">Vault</span>
              </div>
              <span className="text-xs font-bold text-[#717171] uppercase tracking-wider block">Document Locker</span>
            </div>
          </div>
        </div>

        {/* Navigation list with larger, comfortable text */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id && (!item.hasSubtree || !activeFolderId);

            return (
              <div key={item.id}>
                <button
                  onClick={() => {
                    setCurrentView(item.id);
                    if (item.hasSubtree) setActiveFolderId(null);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                    isActive
                      ? 'bg-[#E8F5E9] text-[#2E7D32] shadow-2xs'
                      : 'text-[#4D4D4D] hover:text-[#263238] hover:bg-[#F5F7FA]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-[#4CAF4F]' : 'text-[#717171]'}`} />
                    <span className="tracking-tight">{item.label}</span>
                  </div>

                  {item.hasSubtree && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFoldersExpanded(!foldersExpanded);
                      }}
                      className={`p-1 rounded-md ${isActive ? 'text-[#4CAF4F]' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      {foldersExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  )}
                </button>

                {/* Nested Folders Tree */}
                {item.hasSubtree && foldersExpanded && (
                  <div className="ml-5 pl-3 border-l-2 border-slate-100 my-1.5 space-y-1">
                    {folders.map((f) => {
                      const isFolderActive = currentView === 'documents' && activeFolderId === f.id;
                      return (
                        <button
                          key={f.id}
                          onClick={() => {
                            setCurrentView('documents');
                            setActiveFolderId(f.id);
                          }}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all truncate text-left ${
                            isFolderActive
                              ? 'bg-[#E8F5E9] text-[#2E7D32]'
                              : 'text-[#717171] hover:text-[#263238] hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate">{f.name}</span>
                          {f.file_count > 0 && (
                            <span className="text-xs text-slate-400 font-bold ml-1">
                              {f.file_count}
                            </span>
                          )}
                        </button>
                      );
                    })}

                    <button
                      onClick={onOpenNewFolder}
                      className="w-full flex items-center gap-2 px-3.5 py-2.5 text-sm text-[#4CAF4F] hover:text-[#388E3C] hover:bg-[#E8F5E9]/50 rounded-lg font-bold transition-colors text-left"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Folder</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom section: Settings, Notifications, Profile Card */}
      <div className="p-4 border-t border-slate-100 space-y-2 bg-[#F5F7FA]/70">
        <button
          onClick={onGoToHome}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-bold text-[#4D4D4D] hover:text-[#4CAF4F] hover:bg-white rounded-xl transition-colors"
          title="Return to Public Website"
        >
          <Globe className="w-4 h-4 text-[#717171]" />
          <span>Public Homepage</span>
        </button>

        <button
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-bold text-[#4D4D4D] hover:text-[#263238] hover:bg-white rounded-xl transition-colors"
        >
          <Settings className="w-4 h-4 text-[#717171]" />
          <span>Settings</span>
        </button>

        <button
          onClick={onOpenNotifications}
          className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#4D4D4D] hover:text-[#263238] hover:bg-white rounded-xl transition-colors"
        >
          <div className="flex items-center gap-3">
            <Bell className="w-4 h-4 text-[#717171]" />
            <span>Notifications</span>
          </div>
          {unreadNotificationsCount > 0 && (
            <span className="px-2.5 py-0.5 text-xs font-bold bg-[#4CAF4F] text-white rounded-full">
              {unreadNotificationsCount}
            </span>
          )}
        </button>

        {user && onOpenSupport && (
          <button
            onClick={onOpenSupport}
            className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#4D4D4D] hover:text-[#2E7D32] hover:bg-[#E8F5E9]/60 rounded-xl transition-colors"
            title="Open Help & Support Tickets"
          >
            <div className="flex items-center gap-3">
              <HelpCircle className="w-4 h-4 text-[#4CAF4F]" />
              <span>Help & Support</span>
            </div>
            {openTicketsCount > 0 && (
              <span className="px-2.5 py-0.5 text-xs font-bold bg-[#4CAF4F] text-white rounded-full">
                {openTicketsCount}
              </span>
            )}
          </button>
        )}

        {/* User Profile Card / Guest Actions */}
        <div className="pt-2">
          {!user ? (
            <div className="p-3 rounded-xl bg-white border border-slate-200/80 shadow-xs space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center font-bold text-xs border border-[#C8E6C9]">
                  G
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#263238] truncate">Guest Visitor</p>
                  <p className="text-[10px] text-[#717171] font-medium">1 GB Vault Ready</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={onLogin}
                  className="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-[#263238] rounded-lg text-xs font-bold transition-colors text-center"
                >
                  Log In
                </button>
                <button
                  onClick={onRegister}
                  className="flex-1 py-1.5 px-2 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-lg text-xs font-bold transition-colors text-center shadow-2xs"
                >
                  Sign Up
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={onOpenProfile}
              className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 cursor-pointer transition-all shadow-xs group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center font-black text-sm overflow-hidden flex-shrink-0 border border-[#C8E6C9]">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span>{(profile?.full_name || user?.email || 'U').charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-extrabold text-[#263238] truncate">
                      {profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}
                    </p>
                    <CheckCircle2 className="w-4 h-4 text-[#4CAF4F] flex-shrink-0" />
                  </div>
                  <p className="text-xs text-[#717171] truncate font-medium">
                    {user?.email || ''}
                  </p>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onLogout();
                }}
                className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors ml-1"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
