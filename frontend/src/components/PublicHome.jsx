import React, { useState } from 'react';
import {
  Shield,
  Lock,
  HardDrive,
  FileText,
  Share2,
  Trash2,
  Eye,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Users,
  Code2,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  ChevronRight,
  FolderOpen,
  KeyRound,
  Zap,
  Globe,
  Award
} from 'lucide-react';
import vaultIcon3D from '../assets/vault-3d-icon.png';
import cloudStorage3D from '../assets/cloud-storage-3d.png';
import securityShield3D from '../assets/security-shield-3d.png';

export default function PublicHome({
  user,
  onLogin,
  onSignUp,
  onGoToDashboard
}) {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSent(true);
    setTimeout(() => {
      setContactName('');
      setContactEmail('');
      setContactMessage('');
      setContactSent(false);
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#263238] font-sans selection:bg-[#4CAF4F]/20 selection:text-[#263238]">
      {/* 1. Public Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-2xs">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-20 flex items-center justify-between">
          {/* Logo Branding */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-11 h-11 rounded-xl bg-white shadow-2xs border border-slate-200/80 flex items-center justify-center p-1.5 flex-shrink-0">
              <img src={vaultIcon3D} alt="MyVault Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-[#263238]">MyVault</span>
              <span className="ml-1.5 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-[#E8F5E9] text-[#2E7D32] rounded-full">Cloud</span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-bold text-[#4D4D4D]">
            <a href="#about" className="hover:text-[#4CAF4F] transition-colors">About</a>
            <a href="#features" className="hover:text-[#4CAF4F] transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-[#4CAF4F] transition-colors">How It Works</a>
            <a href="#security" className="hover:text-[#4CAF4F] transition-colors">Security</a>
            <a href="#developers" className="hover:text-[#4CAF4F] transition-colors">Developed By</a>
            <a href="#contact" className="hover:text-[#4CAF4F] transition-colors">Contact</a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {user ? (
              <button
                onClick={onGoToDashboard}
                className="px-5 py-2.5 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-sm hover:shadow-md transition-all flex items-center gap-2"
              >
                <span>Go to My Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  onClick={onLogin}
                  className="px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#263238] hover:text-[#4CAF4F] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-2xs"
                >
                  Log In
                </button>
                <button
                  onClick={onSignUp}
                  className="px-5 py-2.5 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-sm hover:shadow-md transition-all flex items-center gap-1.5 active:scale-95"
                >
                  <span>Sign Up</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-[#F5F7FA] to-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headline & Action */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F5E9] border border-[#C8E6C9] text-xs font-bold text-[#2E7D32]">
                <Sparkles className="w-3.5 h-3.5 text-[#4CAF4F]" />
                <span>Next-Gen Multi-User Encrypted Cloud Locker</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#263238] tracking-tight leading-tight">
                Lessons and insights <br />
                <span className="text-[#4CAF4F]">for your personal data</span>
              </h1>

              <p className="text-base sm:text-lg text-[#717171] font-medium leading-relaxed max-w-xl mx-auto lg:mx-0">
                Where to safely store, organize, preview, and share your critical documents? MyVault provides individual 1 GB encrypted lockers with strict Row-Level Security isolation.
              </p>

              {/* Badges / Metrics Row */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-bold text-[#4D4D4D]">
                <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-2xs">
                  <HardDrive className="w-4 h-4 text-[#4CAF4F]" />
                  <span>1 GB Free Per Account</span>
                </div>
                <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-2xs">
                  <Shield className="w-4 h-4 text-[#4CAF4F]" />
                  <span>Row-Level Security (RLS)</span>
                </div>
                <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-2xs">
                  <Lock className="w-4 h-4 text-[#4CAF4F]" />
                  <span>Zero-Knowledge Privacy</span>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                {user ? (
                  <button
                    onClick={onGoToDashboard}
                    className="w-full sm:w-auto px-8 py-3.5 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-base font-extrabold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    <span>Open My Locker Dashboard</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                ) : (
                  <>
                    <button
                      onClick={onSignUp}
                      className="w-full sm:w-auto px-8 py-3.5 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-base font-extrabold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      <span>Get Started Free</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                    <button
                      onClick={onLogin}
                      className="w-full sm:w-auto px-7 py-3.5 bg-white hover:bg-slate-50 text-[#263238] rounded-xl text-base font-bold border border-slate-200 transition-all shadow-2xs text-center"
                    >
                      <span>Sign In to Account</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Right Column: 3D Visual & Locker Preview */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-72 sm:w-88 aspect-square rounded-3xl bg-gradient-to-tr from-[#E8F5E9] via-white to-blue-50 p-6 border border-slate-200/80 shadow-xl flex items-center justify-center transform hover:scale-102 transition-transform duration-300">
                <img
                  src={cloudStorage3D}
                  alt="MyVault 3D Cloud Locker"
                  className="w-full h-full object-contain filter drop-shadow-md"
                />

                {/* Floating Micro-Badge */}
                <div className="absolute -bottom-4 -left-4 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/80 shadow-lg flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E8F5E9] flex items-center justify-center text-[#2E7D32]">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#263238]">Active Data Isolation</p>
                    <p className="text-[10px] text-[#717171] font-semibold">auth.uid() = user_id</p>
                  </div>
                </div>

                <div className="absolute -top-4 -right-4 bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-slate-200/80 shadow-lg flex items-center gap-2 text-xs font-extrabold text-[#263238]">
                  <CheckCircle2 className="w-4 h-4 text-[#4CAF4F]" />
                  <span>100% Private</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. About MyVault Section */}
      <section id="about" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-[#4CAF4F]">About MyVault</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#263238] tracking-tight mt-2">
              The unseen danger of unsecured documents solved
            </h2>
            <p className="text-base text-[#717171] mt-3 font-medium">
              Most users scatter tax forms, identity proofs, employment contracts, and academic certificates across email threads, messaging apps, and insecure local storage. MyVault was built to provide an institutional-grade personal cloud locker that guarantees complete privacy, verified ownership, and zero data leakage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-[#F5F7FA] border border-slate-200/80 hover:border-[#4CAF4F] transition-all">
              <div className="w-12 h-12 rounded-xl bg-white shadow-2xs flex items-center justify-center text-[#4CAF4F] mb-5">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#263238]">Independent Accounts</h3>
              <p className="text-sm text-[#717171] mt-2 leading-relaxed font-medium">
                Every user receives a unique cryptographic user UUID through Supabase Auth. Profiles, storage quotas, and security contexts are strictly siloed.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#F5F7FA] border border-slate-200/80 hover:border-[#4CAF4F] transition-all">
              <div className="w-12 h-12 rounded-xl bg-white shadow-2xs flex items-center justify-center text-[#4CAF4F] mb-5">
                <HardDrive className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#263238]">Dedicated 1 GB Allocation</h3>
              <p className="text-sm text-[#717171] mt-2 leading-relaxed font-medium">
                Enjoy 1,073,741,824 bytes of high-speed cloud storage. Database triggers strictly enforce individual quotas so one user's uploads never affect another.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#F5F7FA] border border-slate-200/80 hover:border-[#4CAF4F] transition-all">
              <div className="w-12 h-12 rounded-xl bg-white shadow-2xs flex items-center justify-center text-[#4CAF4F] mb-5">
                <Share2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#263238]">Zero-Leak Sharing</h3>
              <p className="text-sm text-[#717171] mt-2 leading-relaxed font-medium">
                Share files safely using expiring token links and optional password protection without ever granting access to your underlying account.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Features Section */}
      <section id="features" className="py-20 bg-[#F5F7FA] border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-[#4CAF4F]">Features & Capabilities</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#263238] tracking-tight mt-2">
              Manage your entire document vault in a single system
            </h2>
            <p className="text-base text-[#717171] mt-3 font-medium">
              Everything you need to secure, view, tag, categorize, and control your essential records.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-[#4CAF4F] transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center mb-4">
                <FolderOpen className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#263238]">Colored Folders & Categories</h4>
              <p className="text-sm text-[#717171] mt-1.5 font-medium leading-relaxed">
                Create custom colored folders to organize documents by year, project, tax season, or department with zero clutter.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-[#4CAF4F] transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center mb-4">
                <Eye className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#263238]">In-App Multi-Format Preview</h4>
              <p className="text-sm text-[#717171] mt-1.5 font-medium leading-relaxed">
                Preview PDFs, high-res images (PNG, JPG, WEBP), Word documents, text notes, and archives directly in your browser with zoom & rotation.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-[#4CAF4F] transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center mb-4">
                <KeyRound className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#263238]">Secure Tokenized Sharing</h4>
              <p className="text-sm text-[#717171] mt-1.5 font-medium leading-relaxed">
                Generate expiring public access tokens with optional password protection and view-only or download permissions.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-[#4CAF4F] transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center mb-4">
                <Trash2 className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#263238]">Recycle Bin Recovery</h4>
              <p className="text-sm text-[#717171] mt-1.5 font-medium leading-relaxed">
                Accidentally deleted a file? Trashed files remain recoverable in your Recycle Bin until you choose to permanently purge them.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-[#4CAF4F] transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#263238]">Instant Search & Tag Filters</h4>
              <p className="text-sm text-[#717171] mt-1.5 font-medium leading-relaxed">
                Filter documents instantly by file type, custom tags (e.g. "Identity", "Tax 2026"), category, or full-text query.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-[#4CAF4F] transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center mb-4">
                <Globe className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#263238]">Google Account Login</h4>
              <p className="text-sm text-[#717171] mt-1.5 font-medium leading-relaxed">
                Sign in seamlessly with Google OAuth or email credentials with instant automatic profile provisioning.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. How It Works Section */}
      <section id="how-it-works" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-[#4CAF4F]">Step-by-Step Workflow</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#263238] tracking-tight mt-2">
              How MyVault protects and serves your documents
            </h2>
            <p className="text-base text-[#717171] mt-3 font-medium">
              Start storing documents securely in under sixty seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#E8F5E9] text-[#2E7D32] text-xl font-black flex items-center justify-center mx-auto border border-[#C8E6C9]">
                1
              </div>
              <h4 className="text-base font-bold text-[#263238]">Create Account</h4>
              <p className="text-xs text-[#717171] font-medium leading-relaxed">
                Register with email or Google. A private cryptographic vault with 1 GB quota is created instantly.
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#E8F5E9] text-[#2E7D32] text-xl font-black flex items-center justify-center mx-auto border border-[#C8E6C9]">
                2
              </div>
              <h4 className="text-base font-bold text-[#263238]">Upload & Organize</h4>
              <p className="text-xs text-[#717171] font-medium leading-relaxed">
                Drag and drop PDFs, images, or docs. Assign custom tags, categories, and organize into color-coded folders.
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#E8F5E9] text-[#2E7D32] text-xl font-black flex items-center justify-center mx-auto border border-[#C8E6C9]">
                3
              </div>
              <h4 className="text-base font-bold text-[#263238]">Preview & Manage</h4>
              <p className="text-xs text-[#717171] font-medium leading-relaxed">
                Inspect files in the browser without downloading. Track exact used space and live storage breakdowns.
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#E8F5E9] text-[#2E7D32] text-xl font-black flex items-center justify-center mx-auto border border-[#C8E6C9]">
                4
              </div>
              <h4 className="text-base font-bold text-[#263238]">Share & Export</h4>
              <p className="text-xs text-[#717171] font-medium leading-relaxed">
                Create password-protected temporary links for banks, employers, or accountants with auto-expiry.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Security & Privacy Deep Dive */}
      <section id="security" className="py-20 bg-[#F5F7FA] border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-[#4CAF4F]">Enterprise Security</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#263238] tracking-tight">
                Designed from the database up for zero cross-tenant leakage
              </h2>
              <p className="text-base text-[#717171] font-medium leading-relaxed">
                Unlike simple web drives that filter files via application logic, MyVault enforces strict security at the PostgreSQL database and storage bucket level.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4CAF4F]" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-[#263238]">PostgreSQL Row-Level Security (RLS)</h5>
                    <p className="text-xs text-[#717171] mt-0.5 font-medium">
                      Every database query automatically applies <code className="px-1.5 py-0.5 bg-slate-200/70 rounded text-[#263238] font-mono text-[11px]">auth.uid() = user_id</code>. It is mathematically impossible for User A to query or mutate User B's records.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4CAF4F]" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-[#263238]">Siloed Private Storage Buckets</h5>
                    <p className="text-xs text-[#717171] mt-0.5 font-medium">
                      Files are stored in private cloud storage where the top-level path matches the authenticated UUID. Public anonymous direct access is blocked.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4CAF4F]" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-[#263238]">Database-Level 1 GB Quota Triggers</h5>
                    <p className="text-xs text-[#717171] mt-0.5 font-medium">
                      A PostgreSQL trigger function calculates active document sums before every write, blocking uploads if the user's quota is exceeded.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xl space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-[#E8F5E9] border border-[#C8E6C9] flex items-center justify-center p-2.5 mx-auto">
                  <img src={securityShield3D} alt="Security Shield" className="w-full h-full object-contain" />
                </div>
                <div className="text-center">
                  <h4 className="text-xl font-extrabold text-[#263238]">Privacy & Compliance Score</h4>
                  <p className="text-xs text-[#717171] mt-1 font-semibold">Verified End-to-End Architecture</p>
                </div>

                <div className="space-y-3 pt-2 text-xs font-bold">
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-500">Authentication Protocol</span>
                    <span className="text-[#263238]">JWT Bearer + Supabase Auth</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-500">Data Isolation</span>
                    <span className="text-[#4CAF4F]">Strict Row-Level Security</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-500">Storage Protection</span>
                    <span className="text-[#263238]">AES-256 Cloud Encryption</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-500">Per-User Quota</span>
                    <span className="text-[#4CAF4F]">1 GB Dedicated (Hard Capped)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Developed By Section */}
      <section id="developers" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-[#4CAF4F]">Creator & Team</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#263238] tracking-tight mt-2">
              Developed by Kartik Borade & Cloud Security Engineers
            </h2>
            <p className="text-base text-[#717171] mt-3 font-medium">
              Architected with a passion for high-performance cloud infrastructure, cyber security, and intuitive human-centric product design.
            </p>
          </div>

          <div className="max-w-3xl mx-auto bg-gradient-to-br from-[#F5F7FA] via-white to-[#E8F5E9]/30 rounded-3xl border border-slate-200/80 p-8 sm:p-10 shadow-sm flex flex-col sm:flex-row items-center gap-8">
            <div className="w-28 h-28 rounded-full bg-[#E8F5E9] border-4 border-white shadow-md flex items-center justify-center text-3xl font-black text-[#2E7D32] flex-shrink-0">
              KB
            </div>

            <div className="space-y-3 text-center sm:text-left flex-1">
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h3 className="text-2xl font-extrabold text-[#263238]">Kartik Shankar Borade</h3>
                  <Award className="w-5 h-5 text-[#4CAF4F]" />
                </div>
                <p className="text-xs font-bold text-[#4CAF4F] uppercase tracking-wider mt-0.5">Lead Architect & Cyber Security Specialist</p>
              </div>

              <p className="text-sm text-[#717171] font-medium leading-relaxed">
                Full-stack engineer specializing in cloud security architectures, scalable database systems, and zero-trust personal storage solutions. Created MyVault to demonstrate production-grade multi-tenant data isolation on modern cloud primitives.
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-[11px] font-bold text-[#2E7D32]">
                <span className="px-3 py-1 bg-[#E8F5E9] rounded-full border border-[#C8E6C9]">Supabase Postgres</span>
                <span className="px-3 py-1 bg-[#E8F5E9] rounded-full border border-[#C8E6C9]">Row-Level Security</span>
                <span className="px-3 py-1 bg-[#E8F5E9] rounded-full border border-[#C8E6C9]">React + Vite</span>
                <span className="px-3 py-1 bg-[#E8F5E9] rounded-full border border-[#C8E6C9]">Vercel Edge</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Contact Us Section */}
      <section id="contact" className="py-20 bg-[#F5F7FA] border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Contact Info */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-[#4CAF4F]">Get In Touch</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#263238] tracking-tight">
                Have questions or need enterprise cloud assistance?
              </h2>
              <p className="text-base text-[#717171] font-medium leading-relaxed">
                Reach out directly to our engineering team for inquiries regarding architecture, data migration, security audits, or feature requests.
              </p>

              <div className="space-y-4 pt-2 text-sm font-semibold text-[#4D4D4D]">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center text-[#4CAF4F]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase">Email Inquiries</p>
                    <a href="mailto:kartikborade80@gmail.com" className="font-extrabold text-[#263238] hover:text-[#4CAF4F] transition-colors">
                      kartikborade80@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center text-[#4CAF4F]">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase">Direct Support</p>
                    <p className="font-extrabold text-[#263238]">+91 80103 74800</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center text-[#4CAF4F]">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase">Deployment Region</p>
                    <p className="font-extrabold text-[#263238]">Global CDN (ap-southeast-1 / iad1)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Contact Form */}
            <div className="lg:col-span-7">
              <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm">
                <h3 className="text-xl font-extrabold text-[#263238] mb-1">Send a Message</h3>
                <p className="text-xs text-[#717171] font-medium mb-6">We typically reply within 24 business hours.</p>

                {contactSent ? (
                  <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-sm font-bold flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                    <span>Thank you! Your message has been received. Our team will get back to you shortly.</span>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#263238] mb-1.5">Your Name</label>
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Kartik Borade"
                          className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#263238] mb-1.5">Email Address</label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#263238] mb-1.5">Message / Inquiry</label>
                      <textarea
                        rows={4}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Tell us what you're working on or ask a question about MyVault Cloud..."
                        className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl p-4 text-sm font-medium text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-sm font-extrabold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      <span>Send Message</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Public Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-12">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-[#717171] font-medium">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 p-1">
              <img src={vaultIcon3D} alt="MyVault" className="w-full h-full object-contain" />
            </div>
            <span className="font-black text-[#263238] text-sm">MyVault Cloud</span>
            <span>•</span>
            <span>© 2026 All Rights Reserved</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#about" className="hover:text-[#4CAF4F] transition-colors font-bold">About</a>
            <a href="#features" className="hover:text-[#4CAF4F] transition-colors font-bold">Features</a>
            <a href="#security" className="hover:text-[#4CAF4F] transition-colors font-bold">Security</a>
            <a href="#contact" className="hover:text-[#4CAF4F] transition-colors font-bold">Contact</a>
            {user ? (
              <button onClick={onGoToDashboard} className="text-[#4CAF4F] font-extrabold hover:underline">
                Dashboard
              </button>
            ) : (
              <button onClick={onLogin} className="text-[#4CAF4F] font-extrabold hover:underline">
                Sign In
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
