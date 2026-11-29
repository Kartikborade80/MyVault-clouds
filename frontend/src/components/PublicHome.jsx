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
  Award,
  AlertCircle
} from 'lucide-react';
import { submitContactEnquiry } from '../supabaseClient';
import vaultIcon3D from '../assets/vault-3d-icon.png';
import cloudStorage3D from '../assets/cloud-storage-3d.png';
import securityShield3D from '../assets/security-shield-3d.png';
import kartikPhoto from '../assets/kartik-borade.jpg';

export default function PublicHome({
  user,
  onLogin,
  onSignUp,
  onGoToDashboard
}) {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactError, setContactError] = useState(null);
  const [contactSent, setContactSent] = useState(false);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactError(null);
    setContactSending(true);
    try {
      await submitContactEnquiry({
        name: contactName,
        email: contactEmail,
        message: contactMessage
      });
      setContactName('');
      setContactEmail('');
      setContactMessage('');
      setContactSent(true);
      setTimeout(() => {
        setContactSent(false);
      }, 5000);
    } catch (err) {
      console.error('Contact enquiry error:', err);
      setContactError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setContactSending(false);
    }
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
            <span className="text-xs font-black uppercase tracking-widest text-[#4CAF4F]">Creator</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#263238] tracking-tight mt-2">
              Developed by Kartik Borade
            </h2>
            <p className="text-base text-[#717171] mt-3 font-medium">
              Connect on LinkedIn, Instagram, GitHub & Portfolio
            </p>
          </div>

          <div className="max-w-2xl mx-auto bg-gradient-to-br from-[#F5F7FA] via-white to-[#E8F5E9]/30 rounded-3xl border border-slate-200/80 p-8 sm:p-10 shadow-sm flex flex-col sm:flex-row items-center gap-7">
            <div className="w-28 h-28 rounded-full border-4 border-white shadow-lg overflow-hidden flex-shrink-0 bg-[#E8F5E9]">
              <img
                src={kartikPhoto}
                alt="Kartik Borade"
                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
              />
            </div>

            <div className="space-y-3 text-center sm:text-left flex-1">
              <div>
                <h3 className="text-2xl font-extrabold text-[#263238]">Kartik Borade</h3>
                <p className="text-sm text-[#717171] font-medium mt-1">
                  Creator of MyVault Cloud document storage platform.
                </p>
              </div>

              {/* Social Links: LinkedIn, Portfolio, GitHub */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-2">
                <a
                  href="https://www.linkedin.com/in/kartikborade/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#0A66C2] hover:bg-[#004182] text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow"
                >
                  <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                  </svg>
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3 ml-0.5" />
                </a>

                <a
                  href="https://kartik-borade-portfolio.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow"
                >
                  <Globe className="w-3.5 h-3.5 text-white" />
                  <span>Portfolio</span>
                  <ExternalLink className="w-3 h-3 ml-0.5" />
                </a>

                <a
                  href="https://www.instagram.com/kb_kartikborade/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] hover:opacity-90 text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow"
                >
                  <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                  <span>Instagram</span>
                  <ExternalLink className="w-3 h-3 ml-0.5" />
                </a>

                <a
                  href="https://github.com/Kartikborade80"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#24292F] hover:bg-black text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow"
                >
                  <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                  </svg>
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3 ml-0.5" />
                </a>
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
                    {contactError && (
                      <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
                        <span>{contactError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#263238] mb-1.5">Your Name</label>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="First Name and Last Name"
                          className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-[#263238] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#263238] mb-1.5">Email Address</label>
                        <input
                          type="email"
                          required
                          maxLength={254}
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
                        maxLength={5000}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Tell us what you're working on or ask a question about MyVault Cloud..."
                        className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl p-4 text-sm font-medium text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F] transition-all resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={contactSending}
                      className="w-full py-3 bg-[#4CAF4F] hover:bg-[#388E3C] disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl text-sm font-extrabold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      {contactSending ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Send Message</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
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
