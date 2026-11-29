import React from 'react';
import {
  ArrowLeft,
  ChevronRight,
  SlidersHorizontal,
  Share2,
  Upload,
  Search,
  LayoutGrid,
  List,
  FolderPlus,
  ArrowRight,
  HelpCircle
} from 'lucide-react';

export default function Header({
  breadcrumbs = [],
  title,
  searchQuery,
  setSearchQuery,
  onOpenFilter,
  onOpenUpload,
  onOpenNewFolder,
  onShareFolder,
  onOpenSupport,
  openTicketsCount = 0,
  viewMode,
  setViewMode,
  onBack,
  user = null,
  onLogin = () => {},
  onRegister = () => {}
}) {
  return (
    <header className="px-8 pt-8 pb-6 bg-white border-b border-slate-100">
      {/* Top Bar: Breadcrumbs & Primary Actions */}
      <div className="flex items-center justify-between pb-3">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-sm text-[#717171] font-semibold">
          {breadcrumbs.length > 1 && (
            <button
              onClick={onBack}
              className="p-2 text-slate-400 hover:text-[#263238] hover:bg-slate-100 rounded-lg transition-colors mr-1"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={idx}>
                {idx > 0 && <ChevronRight className="w-4 h-4 text-slate-300" />}
                <button
                  onClick={crumb.onClick}
                  className={`transition-colors truncate max-w-[220px] ${
                    isLast ? 'text-[#263238] font-extrabold text-base' : 'hover:text-[#4CAF4F]'
                  }`}
                >
                  {crumb.label}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Action Buttons styled like Nexcent */}
        <div className="flex items-center gap-3">
          {!user ? (
            <>
              <button
                onClick={onLogin}
                className="px-4 py-2.5 text-sm font-extrabold text-[#263238] hover:text-[#4CAF4F] bg-white hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors shadow-2xs"
              >
                Sign In
              </button>
              <button
                onClick={onRegister}
                className="px-5 py-2.5 text-sm font-extrabold bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-lg transition-all flex items-center gap-1.5 shadow-sm hover:shadow active:scale-95"
              >
                <span>Register Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              {onOpenNewFolder && (
                <button
                  onClick={onOpenNewFolder}
                  className="px-4 py-2.5 text-sm font-bold text-[#4D4D4D] hover:text-[#263238] bg-white hover:bg-slate-50 rounded-lg border border-slate-200 transition-all flex items-center gap-2 shadow-xs"
                >
                  <FolderPlus className="w-4 h-4 text-[#4CAF4F]" />
                  <span>New folder</span>
                </button>
              )}

              {onShareFolder && (
                <button
                  onClick={onShareFolder}
                  className="px-4 py-2.5 text-sm font-bold text-[#4D4D4D] hover:text-[#263238] bg-white hover:bg-slate-50 rounded-lg border border-slate-200 transition-all flex items-center gap-2 shadow-xs"
                >
                  <Share2 className="w-4 h-4 text-[#4CAF4F]" />
                  <span>Share</span>
                </button>
              )}

              {onOpenSupport && (
                <button
                  onClick={onOpenSupport}
                  title="Help & Support Tickets"
                  className="relative px-3.5 py-2.5 text-sm font-bold text-[#4D4D4D] hover:text-[#2E7D32] bg-white hover:bg-[#E8F5E9]/50 rounded-lg border border-slate-200 hover:border-[#C8E6C9] transition-all flex items-center gap-2 shadow-xs"
                >
                  <HelpCircle className="w-4 h-4 text-[#4CAF4F]" />
                  <span>Help</span>
                  {openTicketsCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-[#4CAF4F] text-white rounded-full leading-none">
                      {openTicketsCount}
                    </span>
                  )}
                </button>
              )}

              {/* Nexcent Signature Green Primary Button */}
              <button
                onClick={onOpenUpload}
                className="px-6 py-2.5 text-sm font-extrabold bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-lg transition-all flex items-center gap-2 shadow-sm hover:shadow-md active:scale-95"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Document</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Page Title & Controls Row */}
      <div className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#263238] tracking-tight">
            {title}
          </h1>
          <p className="text-base text-[#717171] mt-1.5 font-medium">
            Manage your personal documents in a single secure cloud vault
          </p>
        </div>

        <div className="flex items-center gap-3.5">
          {/* Search Input */}
          <div className="relative min-w-[280px] md:min-w-[340px]">
            <Search className="w-4 h-4 text-[#717171] absolute left-4 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents, tags, categories..."
              className="w-full bg-[#F5F7FA] text-base font-medium pl-12 pr-4 py-2.5 rounded-lg border border-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all"
            />
          </div>

          {/* Filter Button */}
          <button
            onClick={onOpenFilter}
            className="px-5 py-2.5 bg-white text-base font-bold text-[#4D4D4D] hover:text-[#263238] rounded-lg border border-slate-200 transition-all flex items-center gap-2 shadow-xs hover:bg-[#F5F7FA]"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#4CAF4F]" />
            <span>Filter</span>
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-[#F5F7FA] border border-slate-200 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'grid' ? 'bg-[#4CAF4F] text-white shadow-xs' : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list' ? 'bg-[#4CAF4F] text-white shadow-xs' : 'text-slate-400 hover:text-slate-700'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
