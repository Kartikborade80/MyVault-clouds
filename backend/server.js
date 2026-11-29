const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'myvault_ultra_secure_jwt_secret_key_2026';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Storage directory
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const AVATARS_DIR = path.join(UPLOADS_DIR, 'avatars');
if (!fs.existsSync(AVATARS_DIR)) {
  fs.mkdirSync(AVATARS_DIR, { recursive: true });
}
app.use('/uploads/avatars', express.static(AVATARS_DIR));

// Multer storage engine
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const userFolder = path.join(UPLOADS_DIR, req.user ? req.user.id : 'temp');
    if (!fs.existsSync(userFolder)) {
      fs.mkdirSync(userFolder, { recursive: true });
    }
    cb(null, userFolder);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + crypto.randomBytes(6).toString('hex');
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, uniqueSuffix + '-' + safeName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 250 * 1024 * 1024 } // 250 MB max per file
});

const avatarUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, AVATARS_DIR),
    filename: (req, file, cb) => cb(null, 'avatar-' + Date.now() + path.extname(file.originalname))
  }),
  limits: { fileSize: 10 * 1024 * 1024 }
});

// Authentication Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Authentication token required' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.status === 'deactivated') return res.status(403).json({ error: 'Account has been deactivated. Please contact support.' });
    req.user = user;
    next();
  });
}

function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Administrator access required' });
  }
}

// Helper: Seed Default Users and Initial Sample Documents
function seedInitialData() {
  const adminCheck = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@myvault.com');
  let adminId;
  if (!adminCheck) {
    adminId = crypto.randomUUID();
    const hash = bcrypt.hashSync('Admin@123456', 10);
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, mobile, country, role, is_verified, storage_quota)
      VALUES (?, 'System Administrator', 'admin@myvault.com', ?, '+1-800-555-0199', 'United States', 'admin', 1, 53687091200)
    `).run(adminId, hash);
  } else {
    adminId = adminCheck.id;
  }

  const demoCheck = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@myvault.com');
  if (!demoCheck) {
    const demoId = crypto.randomUUID();
    const hash = bcrypt.hashSync('Demo@123456', 10);
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, mobile, dob, address, country, role, is_verified, storage_quota)
      VALUES (?, 'Kartik Borade', 'demo@myvault.com', ?, '+1-555-0143', '1995-06-15', '452 Innovation Blvd, Suite 300', 'United States', 'user', 1, 10737418240)
    `).run(demoId, hash);

    // Create default folders matching the reference screenshot design!
    const folderIds = {};
    const foldersToCreate = [
      { name: 'UX research', color: '#6366F1' },
      { name: 'Raw data', color: '#3B82F6' },
      { name: 'Processed data', color: '#10B981' },
      { name: 'Reports', color: '#F59E0B' },
      { name: 'Data visualization', color: '#EC4899' },
      { name: 'Ideas and Insights', color: '#8B5CF6' }
    ];

    const insertFolder = db.prepare('INSERT INTO folders (id, user_id, name, color) VALUES (?, ?, ?, ?)');
    for (const f of foldersToCreate) {
      const fid = crypto.randomUUID();
      folderIds[f.name] = fid;
      insertFolder.run(fid, demoId, f.name, f.color);
    }

    // Create user uploads directory for demo
    const demoDir = path.join(UPLOADS_DIR, demoId);
    if (!fs.existsSync(demoDir)) fs.mkdirSync(demoDir, { recursive: true });

    // Helper to generate sample file
    const sampleFiles = [
      {
        name: 'Passport_Scan_Copy.pdf',
        folder: folderIds['Processed data'],
        category: 'Identity Documents',
        tags: ['Identity', 'Official', 'Verified'],
        content: '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\nxref\n0 4\n0000000000 65535 f\n0000000009 00000 n\n0000000052 00000 n\n0000000101 00000 n\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n178\n%%EOF',
        mime: 'application/pdf',
        ext: 'pdf'
      },
      {
        name: 'Annual_Financial_Report_2025.pdf',
        folder: folderIds['Reports'],
        category: 'Banking and Financial Documents',
        tags: ['Finance', 'Audit', 'Annual'],
        content: '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\nxref\n0 4\n0000000000 65535 f\n0000000009 00000 n\n0000000052 00000 n\n0000000101 00000 n\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n178\n%%EOF',
        mime: 'application/pdf',
        ext: 'pdf'
      },
      {
        name: 'Master_Degree_Certificate.pdf',
        folder: folderIds['UX research'],
        category: 'Education Documents',
        tags: ['Degree', 'Academics'],
        content: '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\nxref\n0 4\n0000000000 65535 f\n0000000009 00000 n\n0000000052 00000 n\n0000000101 00000 n\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n178\n%%EOF',
        mime: 'application/pdf',
        ext: 'pdf'
      },
      {
        name: 'Health_Insurance_Policy.txt',
        folder: folderIds['Processed data'],
        category: 'Medical Documents',
        tags: ['Insurance', 'Health', 'Policy'],
        content: 'MYVAULT SECURE HEALTH POLICY DOCUMENT\n\nPolicy Number: MV-HLTH-882910\nCoverage: Comprehensive Global Health & Dental\nEffective Date: 2026-01-01\nExpiration Date: 2027-01-01\nBeneficiary: Kartik Borade\nEmergency Hotlines: +1-800-444-HLTH',
        mime: 'text/plain',
        ext: 'txt'
      },
      {
        name: 'Market_Research_Summary.txt',
        folder: folderIds['Ideas and Insights'],
        category: 'Work Documents',
        tags: ['Marketing', 'Analytics', 'Sales'],
        content: 'Q4 User Feedback & Architecture Survey Summary:\n- 98% user satisfaction with vault encryption\n- Instant document preview saves 15 mins daily\n- Top requested features: 2FA & secure client links (Implemented)',
        mime: 'text/plain',
        ext: 'txt'
      }
    ];

    const insertDoc = db.prepare(`
      INSERT INTO documents (
        id, user_id, folder_id, category, name, original_name,
        file_path, file_size, mime_type, file_ext, file_hash,
        description, tags, is_favorite, is_recycle_bin
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
    `);

    sampleFiles.forEach((file, idx) => {
      const docId = crypto.randomUUID();
      const fileName = `${docId}-${file.name}`;
      const fullPath = path.join(demoDir, fileName);
      fs.writeFileSync(fullPath, file.content);
      const stats = fs.statSync(fullPath);
      const hash = crypto.createHash('sha256').update(file.content).digest('hex');

      insertDoc.run(
        docId,
        demoId,
        file.folder,
        file.category,
        file.name,
        file.name,
        fullPath,
        stats.size,
        file.mime,
        file.ext,
        hash,
        'Secure personal vault document stored with cloud encryption.',
        JSON.stringify(file.tags),
        idx === 0 || idx === 1 ? 1 : 0
      );
    });

    // Add initial notifications
    const insertNotif = db.prepare('INSERT INTO notifications (id, user_id, title, message, type) VALUES (?, ?, ?, ?, ?)');
    insertNotif.run(crypto.randomUUID(), demoId, 'Welcome to MyVault', 'Your personal cloud document locker is now active and protected with encryption.', 'success');
    insertNotif.run(crypto.randomUUID(), demoId, 'Storage Activated', '10.0 GB of high-speed cloud document storage has been allocated to your account.', 'info');
  }
}

seedInitialData();

// ==========================================
// 1. AUTHENTICATION & PROFILE APIS
// ==========================================

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, mobile, country } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Full name, email, and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email address already exists' });
    }

    const userId = crypto.randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);
    const quota = 10737418240; // 10 GB

    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, mobile, country, role, is_verified, storage_quota)
      VALUES (?, ?, ?, ?, ?, ?, 'user', 1, ?)
    `).run(userId, name.trim(), normalizedEmail, passwordHash, mobile || '', country || '', quota);

    // Create default folders for new user
    const defaultFolders = ['Identity Documents', 'Financial Records', 'Work & Projects', 'Personal Vault'];
    const insertFolder = db.prepare('INSERT INTO folders (id, user_id, name, color) VALUES (?, ?, ?, ?)');
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];
    defaultFolders.forEach((fName, i) => {
      insertFolder.run(crypto.randomUUID(), userId, fName, colors[i]);
    });

    // Notification
    db.prepare('INSERT INTO notifications (id, user_id, title, message, type) VALUES (?, ?, ?, ?, ?)').run(
      crypto.randomUUID(),
      userId,
      'Welcome to MyVault!',
      'Your encrypted document vault has been initialized with 10 GB free storage.',
      'success'
    );

    // Generate JWT
    const token = jwt.sign({ id: userId, email: normalizedEmail, role: 'user' }, JWT_SECRET, { expiresIn: '7d' });
    const user = db.prepare('SELECT id, name, email, mobile, dob, address, country, profile_picture, role, storage_quota, two_factor_enabled, created_at FROM users WHERE id = ?').get(userId);

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email address or password' });
    }

    if (user.status === 'deactivated') {
      return res.status(403).json({ error: 'Account is deactivated. Please contact support.' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      // Record failed attempt
      db.prepare('INSERT INTO login_history (id, user_id, ip_address, user_agent, status) VALUES (?, ?, ?, ?, ?)').run(
        crypto.randomUUID(),
        user.id,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || '',
        'failed'
      );
      return res.status(401).json({ error: 'Invalid email address or password' });
    }

    // Record successful login
    db.prepare('INSERT INTO login_history (id, user_id, ip_address, user_agent, status) VALUES (?, ?, ?, ?, ?)').run(
      crypto.randomUUID(),
      user.id,
      req.ip || '127.0.0.1',
      req.headers['user-agent'] || '',
      'success'
    );

    // Check 2FA
    if (user.two_factor_enabled) {
      const tempToken = jwt.sign({ id: user.id, is2FA: true }, JWT_SECRET, { expiresIn: '10m' });
      return res.json({
        requires2FA: true,
        tempToken,
        message: 'Two-Factor Authentication code required'
      });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    const userProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      dob: user.dob,
      address: user.address,
      country: user.country,
      profile_picture: user.profile_picture,
      role: user.role,
      storage_quota: user.storage_quota,
      two_factor_enabled: Boolean(user.two_factor_enabled),
      created_at: user.created_at
    };

    res.json({
      message: 'Login successful',
      token,
      user: userProfile
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Verify 2FA
app.post('/api/auth/verify-2fa', (req, res) => {
  const { tempToken, code } = req.body;
  if (!tempToken || !code) return res.status(400).json({ error: 'Token and 2FA code required' });

  jwt.verify(tempToken, JWT_SECRET, (err, decoded) => {
    if (err || !decoded.is2FA) return res.status(403).json({ error: 'Invalid or expired 2FA session' });
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Validate 6 digit code (for demo, accept 123456 or matching stored code)
    if (code !== '123456' && code !== user.two_factor_secret) {
      return res.status(400).json({ error: 'Invalid 2FA code. (Use 123456 for demo)' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      message: '2FA verification successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        dob: user.dob,
        address: user.address,
        country: user.country,
        profile_picture: user.profile_picture,
        role: user.role,
        storage_quota: user.storage_quota,
        two_factor_enabled: true,
        created_at: user.created_at
      }
    });
  });
});

// Get Profile
app.get('/api/auth/profile', authenticateToken, (req, res) => {
  const user = db.prepare(`
    SELECT id, name, email, mobile, dob, address, country, profile_picture,
           role, storage_quota, status, two_factor_enabled, created_at, updated_at
    FROM users WHERE id = ?
  `).get(req.user.id);
  res.json({ user });
});

// Update Profile
app.put('/api/auth/profile', authenticateToken, (req, res) => {
  const { name, mobile, dob, address, country } = req.body;
  db.prepare(`
    UPDATE users SET
      name = COALESCE(?, name),
      mobile = COALESCE(?, mobile),
      dob = COALESCE(?, dob),
      address = COALESCE(?, address),
      country = COALESCE(?, country),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(name, mobile, dob, address, country, req.user.id);

  const updated = db.prepare(`
    SELECT id, name, email, mobile, dob, address, country, profile_picture,
           role, storage_quota, two_factor_enabled, created_at
    FROM users WHERE id = ?
  `).get(req.user.id);

  res.json({ message: 'Profile updated successfully', user: updated });
});

// Upload Profile Picture
app.post('/api/auth/profile-picture', authenticateToken, avatarUpload.single('avatar'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
  const avatarUrl = `/uploads/avatars/${req.file.filename}`;
  db.prepare('UPDATE users SET profile_picture = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(avatarUrl, req.user.id);
  res.json({ message: 'Avatar updated successfully', profile_picture: avatarUrl });
});

// Change Password
app.put('/api/auth/change-password', authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required' });
  }

  const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
  const match = await bcrypt.compare(currentPassword, user.password_hash);
  if (!match) return res.status(400).json({ error: 'Current password does not match' });

  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters long' });
  }

  const newHash = await bcrypt.hash(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newHash, req.user.id);

  // Notification
  db.prepare('INSERT INTO notifications (id, user_id, title, message, type) VALUES (?, ?, ?, ?, ?)').run(
    crypto.randomUUID(),
    req.user.id,
    'Password Changed',
    'Your account password was updated successfully.',
    'info'
  );

  res.json({ message: 'Password updated successfully' });
});

// Toggle 2FA
app.post('/api/auth/toggle-2fa', authenticateToken, (req, res) => {
  const { enable } = req.body;
  const newStatus = enable ? 1 : 0;
  const secret = enable ? '123456' : ''; // Demo 2FA code
  db.prepare('UPDATE users SET two_factor_enabled = ?, two_factor_secret = ? WHERE id = ?').run(newStatus, secret, req.user.id);
  res.json({
    message: enable ? 'Two-Factor Authentication enabled. Verification code: 123456' : 'Two-Factor Authentication disabled',
    two_factor_enabled: Boolean(newStatus)
  });
});

// Login Sessions History
app.get('/api/auth/sessions', authenticateToken, (req, res) => {
  const sessions = db.prepare('SELECT * FROM login_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(req.user.id);
  res.json({ sessions });
});

// ==========================================
// 2. FOLDERS & CATEGORIES APIS
// ==========================================

// Get Folders
app.get('/api/folders', authenticateToken, (req, res) => {
  const folders = db.prepare(`
    SELECT f.*,
      COUNT(d.id) AS file_count,
      COALESCE(SUM(d.file_size), 0) AS total_size
    FROM folders f
    LEFT JOIN documents d ON d.folder_id = f.id AND d.is_recycle_bin = 0
    WHERE f.user_id = ?
    GROUP BY f.id
    ORDER BY f.created_at ASC
  `).all(req.user.id);
  res.json({ folders });
});

// Create Folder
app.post('/api/folders', authenticateToken, (req, res) => {
  const { name, parent_id, color } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Folder name is required' });

  const id = crypto.randomUUID();
  db.prepare('INSERT INTO folders (id, user_id, name, parent_id, color) VALUES (?, ?, ?, ?, ?)').run(
    id,
    req.user.id,
    name.trim(),
    parent_id || null,
    color || '#3B82F6'
  );

  const folder = db.prepare('SELECT *, 0 AS file_count, 0 AS total_size FROM folders WHERE id = ?').get(id);
  res.status(201).json({ message: 'Folder created', folder });
});

// Rename Folder
app.put('/api/folders/:id', authenticateToken, (req, res) => {
  const { name, color } = req.body;
  db.prepare('UPDATE folders SET name = COALESCE(?, name), color = COALESCE(?, color), updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?').run(
    name ? name.trim() : null,
    color,
    req.params.id,
    req.user.id
  );
  const folder = db.prepare('SELECT * FROM folders WHERE id = ?').get(req.params.id);
  res.json({ message: 'Folder updated', folder });
});

// Delete Folder
app.delete('/api/folders/:id', authenticateToken, (req, res) => {
  // Move documents in this folder to root (folder_id = null)
  db.prepare('UPDATE documents SET folder_id = NULL WHERE folder_id = ? AND user_id = ?').run(req.params.id, req.user.id);
  db.prepare('DELETE FROM folders WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ message: 'Folder deleted, contained documents moved to root' });
});

// Get Categories
app.get('/api/categories', authenticateToken, (req, res) => {
  const categories = db.prepare(`
    SELECT c.*,
      COUNT(d.id) AS file_count,
      COALESCE(SUM(d.file_size), 0) AS total_size
    FROM categories c
    LEFT JOIN documents d ON d.category = c.name AND d.user_id = ? AND d.is_recycle_bin = 0
    WHERE c.user_id IS NULL OR c.user_id = ?
    GROUP BY c.name
    ORDER BY c.created_at ASC
  `).all(req.user.id, req.user.id);
  res.json({ categories });
});

// Add Custom Category
app.post('/api/categories', authenticateToken, (req, res) => {
  const { name, color, icon } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Category name is required' });

  const id = crypto.randomUUID();
  db.prepare('INSERT INTO categories (id, user_id, name, color, icon) VALUES (?, ?, ?, ?, ?)').run(
    id,
    req.user.id,
    name.trim(),
    color || '#3B82F6',
    icon || 'folder'
  );

  res.status(201).json({ message: 'Category created', id, name: name.trim() });
});

// ==========================================
// 3. DOCUMENTS APIS (Upload, Preview, Download, CRUD)
// ==========================================

// List Documents
app.get('/api/documents', authenticateToken, (req, res) => {
  const {
    folder_id,
    category,
    search,
    format,
    tag,
    is_favorite,
    recycle_bin,
    sort
  } = req.query;

  let query = 'SELECT * FROM documents WHERE user_id = ?';
  const params = [req.user.id];

  if (recycle_bin === 'true' || recycle_bin === '1') {
    query += ' AND is_recycle_bin = 1';
  } else {
    query += ' AND is_recycle_bin = 0';
    if (folder_id !== undefined && folder_id !== '') {
      if (folder_id === 'root') {
        query += ' AND folder_id IS NULL';
      } else {
        query += ' AND folder_id = ?';
        params.push(folder_id);
      }
    }
  }

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  if (is_favorite === 'true' || is_favorite === '1') {
    query += ' AND is_favorite = 1';
  }

  if (format) {
    query += ' AND LOWER(file_ext) = ?';
    params.push(format.toLowerCase());
  }

  if (search) {
    query += ' AND (name LIKE ? OR description LIKE ? OR tags LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  if (tag) {
    query += ' AND tags LIKE ?';
    params.push(`%"${tag}"%`);
  }

  // Sorting
  switch (sort) {
    case 'oldest':
      query += ' ORDER BY created_at ASC';
      break;
    case 'name_asc':
      query += ' ORDER BY name COLLATE NOCASE ASC';
      break;
    case 'name_desc':
      query += ' ORDER BY name COLLATE NOCASE DESC';
      break;
    case 'size_desc':
      query += ' ORDER BY file_size DESC';
      break;
    case 'size_asc':
      query += ' ORDER BY file_size ASC';
      break;
    case 'newest':
    default:
      query += ' ORDER BY created_at DESC';
      break;
  }

  const documents = db.prepare(query).all(...params);
  // Parse tags JSON
  const parsed = documents.map(doc => ({
    ...doc,
    tags: JSON.parse(doc.tags || '[]'),
    is_favorite: Boolean(doc.is_favorite),
    is_recycle_bin: Boolean(doc.is_recycle_bin)
  }));

  res.json({ documents: parsed });
});

// Upload Documents (Supports multiple files)
app.post('/api/documents/upload', authenticateToken, upload.array('files', 15), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files provided for upload' });
    }

    const { folder_id, category, description, tags } = req.body;
    const parsedTags = tags ? (Array.isArray(tags) ? tags : JSON.parse(tags)) : [];

    // Check user storage limit
    const usedRes = db.prepare('SELECT COALESCE(SUM(file_size), 0) AS total FROM documents WHERE user_id = ? AND is_recycle_bin = 0').get(req.user.id);
    const newFilesSize = req.files.reduce((acc, f) => acc + f.size, 0);

    if (usedRes.total + newFilesSize > req.user.storage_quota) {
      // Remove uploaded files from disk
      req.files.forEach(f => {
        if (fs.existsSync(f.path)) fs.unlinkSync(f.path);
      });
      return res.status(400).json({ error: 'Storage quota exceeded. Free up space or upgrade your plan.' });
    }

    const insertDoc = db.prepare(`
      INSERT INTO documents (
        id, user_id, folder_id, category, name, original_name,
        file_path, file_size, mime_type, file_ext, file_hash,
        description, tags, is_favorite, is_recycle_bin
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)
    `);

    const uploadedDocuments = [];

    for (const file of req.files) {
      const fileBuffer = fs.readFileSync(file.path);
      const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
      const ext = path.extname(file.originalname).replace('.', '').toLowerCase() || 'bin';
      const docId = crypto.randomUUID();

      insertDoc.run(
        docId,
        req.user.id,
        folder_id && folder_id !== 'root' ? folder_id : null,
        category || 'Other Documents',
        file.originalname,
        file.originalname,
        file.path,
        file.size,
        file.mimetype || 'application/octet-stream',
        ext,
        hash,
        description || '',
        JSON.stringify(parsedTags)
      );

      uploadedDocuments.push({
        id: docId,
        name: file.originalname,
        file_size: file.size,
        mime_type: file.mimetype,
        file_ext: ext,
        category: category || 'Other Documents',
        created_at: new Date().toISOString()
      });
    }

    // Add notification & log
    db.prepare('INSERT INTO notifications (id, user_id, title, message, type) VALUES (?, ?, ?, ?, ?)').run(
      crypto.randomUUID(),
      req.user.id,
      'Files Uploaded',
      `Successfully uploaded ${req.files.length} document(s).`,
      'success'
    );

    db.prepare('INSERT INTO activity_logs (id, user_id, action, details) VALUES (?, ?, ?, ?)').run(
      crypto.randomUUID(),
      req.user.id,
      'Document Upload',
      `Uploaded: ${req.files.map(f => f.originalname).join(', ')}`
    );

    res.status(201).json({
      message: `${req.files.length} document(s) uploaded successfully`,
      documents: uploadedDocuments
    });
  } catch (err) {
    console.error('Upload processing error:', err);
    res.status(500).json({ error: 'Failed to process document upload' });
  }
});

// Single Document Details
app.get('/api/documents/:id', authenticateToken, (req, res) => {
  const doc = db.prepare('SELECT * FROM documents WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  // Update last accessed
  db.prepare('UPDATE documents SET last_accessed_at = CURRENT_TIMESTAMP WHERE id = ?').run(doc.id);

  res.json({
    document: {
      ...doc,
      tags: JSON.parse(doc.tags || '[]'),
      is_favorite: Boolean(doc.is_favorite),
      is_recycle_bin: Boolean(doc.is_recycle_bin)
    }
  });
});

// Preview Document (Stream directly with Content-Type header)
app.get('/api/documents/:id/preview', authenticateToken, (req, res) => {
  const doc = db.prepare('SELECT * FROM documents WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  if (!fs.existsSync(doc.file_path)) {
    return res.status(404).json({ error: 'Physical file is missing from storage' });
  }

  // Update last accessed
  db.prepare('UPDATE documents SET last_accessed_at = CURRENT_TIMESTAMP WHERE id = ?').run(doc.id);

  res.setHeader('Content-Type', doc.mime_type || 'application/octet-stream');
  res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(doc.original_name)}"`);
  const stream = fs.createReadStream(doc.file_path);
  stream.pipe(res);
});

// Download Document
app.get('/api/documents/:id/download', authenticateToken, (req, res) => {
  const doc = db.prepare('SELECT * FROM documents WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  if (!fs.existsSync(doc.file_path)) {
    return res.status(404).json({ error: 'Physical file is missing from storage' });
  }

  db.prepare('INSERT INTO activity_logs (id, user_id, action, details) VALUES (?, ?, ?, ?)').run(
    crypto.randomUUID(),
    req.user.id,
    'Download',
    `Downloaded ${doc.name}`
  );

  res.download(doc.file_path, doc.original_name);
});

// Update Document (Rename, change category, move folder, edit tags)
app.put('/api/documents/:id', authenticateToken, (req, res) => {
  const { name, category, folder_id, description, tags } = req.body;
  const doc = db.prepare('SELECT * FROM documents WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  const updatedTags = tags !== undefined ? JSON.stringify(tags) : doc.tags;

  db.prepare(`
    UPDATE documents SET
      name = COALESCE(?, name),
      category = COALESCE(?, category),
      folder_id = ?,
      description = COALESCE(?, description),
      tags = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND user_id = ?
  `).run(
    name ? name.trim() : null,
    category || null,
    folder_id === 'root' ? null : (folder_id !== undefined ? folder_id : doc.folder_id),
    description !== undefined ? description : null,
    updatedTags,
    req.params.id,
    req.user.id
  );

  const updated = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
  res.json({
    message: 'Document updated successfully',
    document: {
      ...updated,
      tags: JSON.parse(updated.tags || '[]'),
      is_favorite: Boolean(updated.is_favorite),
      is_recycle_bin: Boolean(updated.is_recycle_bin)
    }
  });
});

// Toggle Favorite
app.post('/api/documents/:id/favorite', authenticateToken, (req, res) => {
  const doc = db.prepare('SELECT is_favorite FROM documents WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  const newStatus = doc.is_favorite ? 0 : 1;
  db.prepare('UPDATE documents SET is_favorite = ? WHERE id = ?').run(newStatus, req.params.id);
  res.json({ message: newStatus ? 'Added to favorites' : 'Removed from favorites', is_favorite: Boolean(newStatus) });
});

// Move to Recycle Bin (Soft Delete)
app.post('/api/documents/:id/trash', authenticateToken, (req, res) => {
  const doc = db.prepare('SELECT * FROM documents WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  db.prepare('UPDATE documents SET is_recycle_bin = 1, deleted_at = CURRENT_TIMESTAMP WHERE id = ?').run(req.params.id);

  db.prepare('INSERT INTO activity_logs (id, user_id, action, details) VALUES (?, ?, ?, ?)').run(
    crypto.randomUUID(),
    req.user.id,
    'Recycle Bin',
    `Moved ${doc.name} to Recycle Bin`
  );

  res.json({ message: 'Document moved to Recycle Bin' });
});

// Restore from Recycle Bin
app.post('/api/documents/:id/restore', authenticateToken, (req, res) => {
  const doc = db.prepare('SELECT * FROM documents WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  db.prepare('UPDATE documents SET is_recycle_bin = 0, deleted_at = NULL WHERE id = ?').run(req.params.id);

  db.prepare('INSERT INTO activity_logs (id, user_id, action, details) VALUES (?, ?, ?, ?)').run(
    crypto.randomUUID(),
    req.user.id,
    'Restore',
    `Restored ${doc.name} from Recycle Bin`
  );

  res.json({ message: 'Document restored successfully' });
});

// Permanently Delete Document
app.delete('/api/documents/:id', authenticateToken, (req, res) => {
  const doc = db.prepare('SELECT * FROM documents WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  // Delete physical file
  if (fs.existsSync(doc.file_path)) {
    try {
      fs.unlinkSync(doc.file_path);
    } catch (e) {
      console.error('File unlink error:', e);
    }
  }

  // Delete DB record and associated shares
  db.prepare('DELETE FROM shared_links WHERE document_id = ?').run(doc.id);
  db.prepare('DELETE FROM documents WHERE id = ?').run(doc.id);

  res.json({ message: 'Document permanently deleted' });
});

// Empty Recycle Bin
app.delete('/api/documents/recycle-bin/empty', authenticateToken, (req, res) => {
  const trashedDocs = db.prepare('SELECT * FROM documents WHERE user_id = ? AND is_recycle_bin = 1').all(req.user.id);

  trashedDocs.forEach(doc => {
    if (fs.existsSync(doc.file_path)) {
      try {
        fs.unlinkSync(doc.file_path);
      } catch (e) {}
    }
    db.prepare('DELETE FROM shared_links WHERE document_id = ?').run(doc.id);
  });

  db.prepare('DELETE FROM documents WHERE user_id = ? AND is_recycle_bin = 1').run(req.user.id);
  res.json({ message: `Purged ${trashedDocs.length} items from Recycle Bin` });
});

// ==========================================
// 4. SECURE DOCUMENT SHARING APIS
// ==========================================

// Create Shared Link
app.post('/api/shares', authenticateToken, async (req, res) => {
  const { document_id, password, expires_in_days, permission } = req.body;
  const doc = db.prepare('SELECT * FROM documents WHERE id = ? AND user_id = ?').get(document_id, req.user.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  const token = crypto.randomBytes(20).toString('hex');
  let passwordHash = null;
  if (password && password.trim()) {
    passwordHash = await bcrypt.hash(password.trim(), 10);
  }

  let expiresAt = null;
  if (expires_in_days) {
    const d = new Date();
    d.setDate(d.getDate() + parseInt(expires_in_days));
    expiresAt = d.toISOString();
  }

  const shareId = crypto.randomUUID();
  db.prepare(`
    INSERT INTO shared_links (id, document_id, user_id, token, password_hash, expires_at, permission)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    shareId,
    doc.id,
    req.user.id,
    token,
    passwordHash,
    expiresAt,
    permission === 'download' ? 'download' : 'view'
  );

  const shareUrl = `/share/${token}`;
  res.status(201).json({
    message: 'Secure share link generated',
    share: {
      id: shareId,
      token,
      shareUrl,
      hasPassword: Boolean(passwordHash),
      permission: permission || 'view',
      expires_at: expiresAt
    }
  });
});

// List My Shares
app.get('/api/shares/my', authenticateToken, (req, res) => {
  const shares = db.prepare(`
    SELECT s.*, d.name AS document_name, d.file_size, d.file_ext
    FROM shared_links s
    JOIN documents d ON d.id = s.document_id
    WHERE s.user_id = ? AND s.is_revoked = 0
    ORDER BY s.created_at DESC
  `).all(req.user.id);

  const formatted = shares.map(s => ({
    ...s,
    hasPassword: Boolean(s.password_hash),
    password_hash: undefined
  }));

  res.json({ shares: formatted });
});

// Revoke Shared Link
app.delete('/api/shares/:id', authenticateToken, (req, res) => {
  db.prepare('UPDATE shared_links SET is_revoked = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ message: 'Share link revoked' });
});

// Public Share Info
app.get('/api/public/share/:token', (req, res) => {
  const share = db.prepare(`
    SELECT s.id, s.token, s.expires_at, s.permission, s.is_revoked, s.password_hash,
           d.name, d.file_size, d.file_ext, d.mime_type, u.name as shared_by
    FROM shared_links s
    JOIN documents d ON d.id = s.document_id
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(req.params.token);

  if (!share || share.is_revoked) {
    return res.status(404).json({ error: 'This share link does not exist or has been revoked by the owner.' });
  }

  if (share.expires_at && new Date(share.expires_at) < new Date()) {
    return res.status(410).json({ error: 'This share link has expired.' });
  }

  res.json({
    share: {
      token: share.token,
      name: share.name,
      file_size: share.file_size,
      file_ext: share.file_ext,
      mime_type: share.mime_type,
      shared_by: share.shared_by,
      permission: share.permission,
      expires_at: share.expires_at,
      requiresPassword: Boolean(share.password_hash)
    }
  });
});

// Public Share Access Verify & Stream
app.post('/api/public/share/:token/access', async (req, res) => {
  const { password } = req.body;
  const share = db.prepare('SELECT * FROM shared_links WHERE token = ? AND is_revoked = 0').get(req.params.token);
  if (!share) return res.status(404).json({ error: 'Share link not found' });

  if (share.expires_at && new Date(share.expires_at) < new Date()) {
    return res.status(410).json({ error: 'Link has expired' });
  }

  if (share.password_hash) {
    if (!password) return res.status(401).json({ error: 'Password required' });
    const match = await bcrypt.compare(password, share.password_hash);
    if (!match) return res.status(401).json({ error: 'Incorrect password' });
  }

  // Generate temporary download/view access token
  const accessToken = jwt.sign({ token: share.token, shareId: share.id }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ accessToken });
});

// Public Share Preview Stream
app.get('/api/public/share/:token/preview', (req, res) => {
  const share = db.prepare(`
    SELECT s.*, d.file_path, d.mime_type, d.original_name
    FROM shared_links s
    JOIN documents d ON d.id = s.document_id
    WHERE s.token = ? AND s.is_revoked = 0
  `).get(req.params.token);

  if (!share || (share.expires_at && new Date(share.expires_at) < new Date())) {
    return res.status(404).json({ error: 'Share not accessible' });
  }

  // Increment access count
  db.prepare('UPDATE shared_links SET access_count = access_count + 1 WHERE id = ?').run(share.id);

  res.setHeader('Content-Type', share.mime_type || 'application/octet-stream');
  res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(share.original_name)}"`);
  const stream = fs.createReadStream(share.file_path);
  stream.pipe(res);
});

// Public Share Download
app.get('/api/public/share/:token/download', (req, res) => {
  const share = db.prepare(`
    SELECT s.*, d.file_path, d.original_name
    FROM shared_links s
    JOIN documents d ON d.id = s.document_id
    WHERE s.token = ? AND s.is_revoked = 0
  `).get(req.params.token);

  if (!share || (share.expires_at && new Date(share.expires_at) < new Date())) {
    return res.status(404).json({ error: 'Share not accessible' });
  }

  if (share.permission !== 'download') {
    return res.status(403).json({ error: 'Owner has granted View-Only access for this link.' });
  }

  db.prepare('UPDATE shared_links SET access_count = access_count + 1 WHERE id = ?').run(share.id);
  res.download(share.file_path, share.original_name);
});

// ==========================================
// 5. STORAGE & DASHBOARD STATS APIS
// ==========================================

app.get('/api/storage/stats', authenticateToken, (req, res) => {
  const totalUsed = db.prepare('SELECT COALESCE(SUM(file_size), 0) AS total, COUNT(id) AS count FROM documents WHERE user_id = ? AND is_recycle_bin = 0').get(req.user.id);
  const recycleUsed = db.prepare('SELECT COALESCE(SUM(file_size), 0) AS total, COUNT(id) AS count FROM documents WHERE user_id = ? AND is_recycle_bin = 1').get(req.user.id);

  // Category breakdown
  const categoryStats = db.prepare(`
    SELECT category,
           COUNT(id) as count,
           SUM(file_size) as total_size
    FROM documents
    WHERE user_id = ? AND is_recycle_bin = 0
    GROUP BY category
    ORDER BY total_size DESC
  `).all(req.user.id);

  // Type breakdown matching the reference screenshot inspector
  const docs = db.prepare('SELECT file_ext, file_size FROM documents WHERE user_id = ? AND is_recycle_bin = 0').all(req.user.id);

  let docTypes = {
    Documents: { count: 0, size: 0 },
    Images: { count: 0, size: 0 },
    Spreadsheets: { count: 0, size: 0 },
    Media: { count: 0, size: 0 },
    Archives: { count: 0, size: 0 },
    Other: { count: 0, size: 0 }
  };

  const docExts = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'pages', 'md'];
  const imgExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'heic'];
  const sheetExts = ['xls', 'xlsx', 'csv', 'numbers'];
  const archiveExts = ['zip', 'rar', '7z', 'tar', 'gz'];
  const mediaExts = ['mp4', 'mov', 'mp3', 'wav', 'm4a'];

  docs.forEach(d => {
    const ext = (d.file_ext || '').toLowerCase();
    if (docExts.includes(ext)) {
      docTypes.Documents.count++;
      docTypes.Documents.size += d.file_size;
    } else if (imgExts.includes(ext)) {
      docTypes.Images.count++;
      docTypes.Images.size += d.file_size;
    } else if (sheetExts.includes(ext)) {
      docTypes.Spreadsheets.count++;
      docTypes.Spreadsheets.size += d.file_size;
    } else if (archiveExts.includes(ext)) {
      docTypes.Archives.count++;
      docTypes.Archives.size += d.file_size;
    } else if (mediaExts.includes(ext)) {
      docTypes.Media.count++;
      docTypes.Media.size += d.file_size;
    } else {
      docTypes.Other.count++;
      docTypes.Other.size += d.file_size;
    }
  });

  const quota = req.user.storage_quota;
  const available = Math.max(0, quota - totalUsed.total);
  const percentage = quota > 0 ? ((totalUsed.total / quota) * 100).toFixed(1) : 0;

  res.json({
    quota,
    used: totalUsed.total,
    file_count: totalUsed.count,
    available,
    percentage: parseFloat(percentage),
    recycle_bin: {
      used: recycleUsed.total,
      count: recycleUsed.count
    },
    category_breakdown: categoryStats,
    type_breakdown: docTypes
  });
});

// Dashboard Overview Stats
app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
  const totalDocs = db.prepare('SELECT COUNT(*) as count FROM documents WHERE user_id = ? AND is_recycle_bin = 0').get(req.user.id).count;
  const totalSize = db.prepare('SELECT COALESCE(SUM(file_size), 0) as total FROM documents WHERE user_id = ? AND is_recycle_bin = 0').get(req.user.id).total;
  const favCount = db.prepare('SELECT COUNT(*) as count FROM documents WHERE user_id = ? AND is_favorite = 1 AND is_recycle_bin = 0').get(req.user.id).count;

  const recentUploads = db.prepare('SELECT * FROM documents WHERE user_id = ? AND is_recycle_bin = 0 ORDER BY created_at DESC LIMIT 6').all(req.user.id);
  const recentViewed = db.prepare('SELECT * FROM documents WHERE user_id = ? AND is_recycle_bin = 0 ORDER BY last_accessed_at DESC LIMIT 6').all(req.user.id);
  const favorites = db.prepare('SELECT * FROM documents WHERE user_id = ? AND is_favorite = 1 AND is_recycle_bin = 0 ORDER BY updated_at DESC LIMIT 6').all(req.user.id);

  const folders = db.prepare(`
    SELECT f.*,
      COUNT(d.id) AS file_count,
      COALESCE(SUM(d.file_size), 0) AS total_size
    FROM folders f
    LEFT JOIN documents d ON d.folder_id = f.id AND d.is_recycle_bin = 0
    WHERE f.user_id = ?
    GROUP BY f.id
    ORDER BY f.created_at ASC
  `).all(req.user.id);

  res.json({
    totalDocs,
    totalSize,
    quota: req.user.storage_quota,
    available: Math.max(0, req.user.storage_quota - totalSize),
    favCount,
    folders,
    recentUploads: recentUploads.map(d => ({ ...d, tags: JSON.parse(d.tags || '[]') })),
    recentViewed: recentViewed.map(d => ({ ...d, tags: JSON.parse(d.tags || '[]') })),
    favorites: favorites.map(d => ({ ...d, tags: JSON.parse(d.tags || '[]') }))
  });
});

// Notifications
app.get('/api/notifications', authenticateToken, (req, res) => {
  const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30').all(req.user.id);
  const unreadCount = db.prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0').get(req.user.id).count;
  res.json({ notifications, unreadCount });
});

app.put('/api/notifications/:id/read', authenticateToken, (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ message: 'Notification marked as read' });
});

app.put('/api/notifications/read-all', authenticateToken, (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
  res.json({ message: 'All notifications marked as read' });
});

// Activity Feed
app.get('/api/activity', authenticateToken, (req, res) => {
  const activities = db.prepare('SELECT * FROM activity_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 25').all(req.user.id);
  res.json({ activities });
});

// ==========================================
// 6. ADMINISTRATOR APIS
// ==========================================

app.get('/api/admin/users', authenticateToken, requireAdmin, (req, res) => {
  const users = db.prepare(`
    SELECT u.id, u.name, u.email, u.mobile, u.country, u.role, u.status, u.storage_quota, u.created_at,
           COUNT(d.id) AS total_files,
           COALESCE(SUM(d.file_size), 0) AS used_storage
    FROM users u
    LEFT JOIN documents d ON d.user_id = u.id AND d.is_recycle_bin = 0
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `).all();
  res.json({ users });
});

app.put('/api/admin/users/:id/status', authenticateToken, requireAdmin, (req, res) => {
  const { status } = req.body;
  if (!['active', 'deactivated'].includes(status)) {
    return res.status(400).json({ error: 'Status must be active or deactivated' });
  }

  // Prevent admin self deactivation
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'Cannot deactivate your own administrator account' });
  }

  db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ message: `User status changed to ${status}` });
});

app.put('/api/admin/users/:id/quota', authenticateToken, requireAdmin, (req, res) => {
  const { quota_gb } = req.body;
  if (!quota_gb || isNaN(quota_gb) || quota_gb <= 0) {
    return res.status(400).json({ error: 'Valid storage quota in GB is required' });
  }

  const bytes = parseInt(quota_gb) * 1024 * 1024 * 1024;
  db.prepare('UPDATE users SET storage_quota = ? WHERE id = ?').run(bytes, req.params.id);
  res.json({ message: `Storage quota updated to ${quota_gb} GB` });
});

app.get('/api/admin/stats', authenticateToken, requireAdmin, (req, res) => {
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  const activeUsers = db.prepare("SELECT COUNT(*) as count FROM users WHERE status = 'active'").get().count;
  const totalDocs = db.prepare('SELECT COUNT(*) as count FROM documents').get().count;
  const totalStorage = db.prepare('SELECT COALESCE(SUM(file_size), 0) as total FROM documents').get().total;
  const recentLogins = db.prepare(`
    SELECT l.*, u.name, u.email
    FROM login_history l
    JOIN users u ON u.id = l.user_id
    ORDER BY l.created_at DESC LIMIT 15
  `).all();

  res.json({
    totalUsers,
    activeUsers,
    totalDocs,
    totalStorage,
    recentLogins
  });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`MyVault backend API server running on http://localhost:${PORT}`);
});
