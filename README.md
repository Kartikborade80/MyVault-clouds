# MyVault – Personal Cloud Document Storage Platform

**MyVault** is a modern, secure, responsive, and fully functional personal cloud document storage platform inspired by high-end digital document lockers and modern workspace file browsers.

---
Website: https://myvault-cloud.vercel.app/
## 🎨 Visual Design Inspiration

The user interface is faithfully inspired by the reference design:
- **Left Sidebar**: Sleek navigation with home, expandable nested folders tree, categories, favorites, recent files, shared documents, recycle bin, storage, and administrator panel. Includes user profile footer card with avatar and direct sign-out.
- **Top Bar**: Interactive breadcrumb navigation path, quick action pills (`New folder`, `Share`), and the signature dark pill **Upload Document** action button.
- **Search & Controls**: Rounded pill search bar (`Q Search`), filter drawer (`Filter`), and grid/list view switcher.
- **Center Folder Grid**: 3D glassmorphism folder cards featuring top folder tabs, document counts, storage sizes, and an active bright blue selected folder state with a document sheet preview peeking out.
- **Right Inspector Drawer ("Info")**: Live storage breakdown cards (e.g., *Documents 48.5 GB* with blue progress bar, *Images 182.4 MB* with coral progress bar), item properties (Size, Created, Last modification, Category), interactive color-coded tags (`• Sales`, `• Marketing`, `• Analytics`), and quick shortcuts for pinned items and activity history.
- **In-App Document Preview Modal**: Native streaming preview for PDFs, image viewer with zoom in/out, rotate, and full-screen controls, formatted text viewer, and original file download.

---

## ☁️ Supabase Cloud Backend Architecture

The backend is connected to the remote **Supabase** cloud instance:
- **Project Ref**: `otqwjlmyqxyqkhnteaze`
- **Region**: `ap-southeast-1`
- **Database**: PostgreSQL 17 with `pgcrypto` & `uuid-ossp`
- **Auth**: Supabase Auth with JWT and automatic session persistence

### 1. Database Schema
- `public.profiles`: Stores user metadata (full name, email, mobile, DOB, address, country, avatar URL, role `user`/`admin`, storage quota, and status).
- `public.folders`: User-created folders with hierarchical `parent_id` support and color tagging.
- `public.categories`: 10 pre-seeded system categories (*Identity Documents*, *Education Documents*, *Government Documents*, *Banking and Financial Documents*, *Personal Documents*, *Certificates*, *Work Documents*, *Medical Documents*, *Travel Documents*, *Other Documents*) + user custom categories.
- `public.documents`: Document metadata, Supabase storage object path, file size, MIME type, extension, tags array, favorite status, recycle bin status, and timestamps.
- `public.shared_links`: Unique share tokens, permission (`view` vs `download`), optional password protection hash, expiration timestamp, and access counter.
- `public.notifications`: Real-time user notification feed with read/unread tracking.
- `public.activity_logs`: User security and operation audit trail.

### 2. Cloud Storage Buckets
- `myvault_documents`: **Private** bucket with 250 MB file size limit and strict RLS policies. Direct public access is disabled; files are accessed via short-lived signed URLs.
- `myvault_avatars`: **Public** bucket with 10 MB file size limit and image MIME-type restriction for user profile pictures.

### 3. Row Level Security (RLS) Policies
- All 7 tables have RLS enabled.
- Authenticated policies enforce `(SELECT auth.uid()) = user_id` for SELECT, INSERT, UPDATE, and DELETE.
- `storage.objects` policies enforce folder ownership based on `(storage.foldername(name))[1] = (SELECT auth.uid())::text`.

### 4. Database Trigger
- `public.handle_new_user()`: Automatically triggers on `auth.users` insert to:
  1. Create a `public.profiles` record.
  2. Create 4 default folders (*Identity Documents*, *Financial Records*, *Work & Projects*, *Personal Vault*).
  3. Send a welcome notification with the 10 GB storage confirmation.

---

## 🚀 Running the Platform

### Frontend
```bash
cd frontend
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### Backend (Optional Express API layer)
```bash
cd backend
node server.js
```
API server runs on **`http://localhost:5000`**.

---

## 🔒 Security & Privacy Guarantees
- Strictly isolated tenant accounts through PostgreSQL Row Level Security.
- Private cloud storage buckets protected against unauthorized downloads.
- Password-protected and expiring share links.
- Soft-delete Recycle Bin with instant recovery and permanent purge options.
