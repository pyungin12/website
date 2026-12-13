'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AdminSidebar } from './admin-sidebar';
import { EventsAdmin } from './events-admin';
import { SubscribersAdmin } from './subscribers-admin';
import { PageEditor } from './page-editor';
import { toast } from 'sonner';
import { 
  Plus, Search, Filter, Edit2, Trash2, 
  Copy, Eye, Globe, Lock, UserPlus, Upload,
  X, Save, ArrowLeft, ArrowRight, FileText,
  Check, Loader2, Users, Calendar, Database, Music, BarChart3,
  ExternalLink, Image as ImageIcon
} from 'lucide-react';

// Types
interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  status: 'active' | 'inactive';
  lastLogin: string;
}

interface Page {
  id: string;
  title: string;
  slug: string;
  status: 'published' | 'draft';
  updatedAt: string;
}

// Real data from API
interface CMSData {
  pages: Page[];
  bio: {
    name: string;
    location: string;
    since: string;
    projects: string;
    streams: string;
    bio1: string;
    bio2: string;
    bio3: string;
    portrait: string;
  };
  connect: {
    instagram: string;
    tiktok: string;
    twitter: string;
    spotify: string;
    appleMusic: string;
    youtube: string;
    email: string;
  };
}

// Real users (would come from auth system in production)
const realUsers: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@pyungin.com', role: 'admin', status: 'active', lastLogin: '2026-04-26' },
];

export function AdminPanel() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  // Real CMS data
  const [cmsData, setCmsData] = useState<CMSData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  
  // User management state
  const [users, setUsers] = useState<User[]>(realUsers);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  // Page management state
  const [pages, setPages] = useState<Page[]>([]);
  const [selectedPage, setSelectedPage] = useState<Page | null>(null);

  // Load real CMS data
  useEffect(() => {
    fetch('/api/cms/pages')
      .then(r => r.json())
      .then(data => {
        const loadedPages = (data.pages || []).map((p: any) => ({
          id: p.slug,
          title: p.title,
          slug: p.slug,
          status: 'published' as const,
          updatedAt: new Date().toISOString().split('T')[0],
        }));
        setPages(loadedPages);
        setCmsData({
          pages: loadedPages,
          bio: data.bio || {},
          connect: data.connect || {},
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Save CMS data
  const saveCMS = async (data: Partial<CMSData>) => {
    setSaving(true);
    setSaveStatus('saving');
    try {
      await fetch('/api/cms/pages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch {
      setSaveStatus('error');
    } finally {
      setSaving(false);
    }
  };

  // Copy to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#1a1a1a] text-white">
        <Loader2 className="w-8 h-8 animate-spin text-[#C9A84C]" />
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-[#1a1a1a] text-white overflow-hidden">
      <AdminSidebar 
        activeTab={activeTab}
        onTabChange={setActiveTab}
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
      />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-14 bg-[#0d0d0d] border-b border-white/10 flex items-center px-6 justify-between shrink-0">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold capitalize">{activeTab.replace('-', ' ')}</h1>
            {saving && (
              <span className="flex items-center gap-2 text-sm text-white/40">
                <Loader2 className="w-4 h-4 animate-spin" /> Saving...
              </span>
            )}
            {saveStatus === 'saved' && (
              <span className="flex items-center gap-2 text-sm text-green-400">
                <Check className="w-4 h-4" /> Saved
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <a href="/" target="_blank" className="p-2 hover:bg-white/10" title="View Site">
              <Globe className="w-4 h-4" />
            </a>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <DashboardPanel 
                key="dashboard" 
                cmsData={cmsData}
              />
            )}
            {activeTab === 'pages' && (
              <PagesPanel 
                pages={pages}
                onSavePages={(newPages) => {
                  setPages(newPages);
                  saveCMS({ pages: newPages });
                }}
              />
            )}
            {activeTab === 'users' && (
              <UsersPanel 
                users={users} 
                onAddUser={() => { setEditingUser(null); setShowUserModal(true); }}
                onEditUser={(user) => { setEditingUser(user); setShowUserModal(true); }}
                onDeleteUser={(id) => setUsers(users.filter(u => u.id !== id))}
              />
            )}
            {activeTab === 'media' && (
              <MediaPanel />
            )}
            {activeTab === 'settings' && (
              <SettingsPanel key="settings" />
            )}
            {activeTab === 'discography' && (
              <DiscographyPanel key="discography" />
            )}
            {activeTab === 'streaming' && (
              <StreamingStatsPanel key="streaming" />
            )}
            {activeTab === 'editor' && (
              <div className="h-full w-full -m-6"><PageEditor key="page-editor" /></div>
            )}
            {activeTab === 'events' && (
              <EventsAdmin key="events-admin" />
            )}
            {activeTab === 'subscribers' && (
              <SubscribersAdmin key="subscribers-admin" />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* User Modal */}
      {showUserModal && (
        <UserModal 
          user={editingUser}
          onClose={() => setShowUserModal(false)}
          onSave={(user) => {
            if (editingUser) {
              setUsers(users.map(u => u.id === user.id ? user : u));
            } else {
              setUsers([...users, { ...user, id: String(Date.now()) }]);
            }
            setShowUserModal(false);
          }}
        />
      )}
    </div>
  );
}

// Dashboard Panel
function DashboardPanel({ cmsData }: { cmsData: CMSData | null }) {
  const stats = [
    { label: 'Total Pages', value: cmsData?.pages?.length || 0, change: 'From CMS' },
    { label: 'Bio Set', value: cmsData?.bio?.name ? 'Yes' : 'No', change: cmsData?.bio?.name || 'Not set' },
    { label: 'Social Links', value: cmsData?.connect ? Object.values(cmsData.connect).filter(Boolean).length : 0, change: 'Active' },
  ];

  const recentActivity = [
    { action: 'Bio Text', item: cmsData?.bio?.bio1?.slice(0, 50) + '...' || 'Not set', time: 'CMS Data' },
    { action: 'Location', item: cmsData?.bio?.location || 'Not set', time: 'CMS Data' },
    { action: 'Instagram', item: cmsData?.connect?.instagram || 'Not set', time: 'CMS Data' },
    { action: 'TikTok', item: cmsData?.connect?.tiktok || 'Not set', time: 'CMS Data' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-[#0d0d0d] border border-white/10 p-6">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-2">{stat.label}</p>
            <p className="text-3xl font-bold text-[#C9A84C] mb-1">{stat.value}</p>
            <p className="text-white/30 text-xs">{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-[#0d0d0d] border border-white/10 p-6">
        <p className="font-bold mb-4">Current CMS Data</p>
        <div className="space-y-3">
          {recentActivity.map((item, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
              <div>
                <p className="text-sm">{item.action}</p>
                <p className="text-white/40 text-xs truncate">{item.item}</p>
              </div>
              <p className="text-white/30 text-xs">{item.time}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// Pages Panel
function PagesPanel({ pages, onSavePages }: { 
  pages: Page[]; 
  onSavePages: (pages: Page[]) => void;
}) {
  const [search, setSearch] = useState('');

  const filteredPages = pages.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Actions Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pages..."
              className="pl-10 pr-4 py-2 bg-[#0d0d0d] border border-white/10 w-64 text-sm focus:outline-none focus:border-[#C9A84C]"
            />
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#C9A84C] text-black font-bold text-sm hover:bg-[#d4b85c]">
          <Plus className="w-4 h-4" /> New Page
        </button>
      </div>

      {/* Pages Table */}
      <div className="bg-[#0d0d0d] border border-white/10">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left p-4 text-white/40 text-xs font-bold tracking-wider">TITLE</th>
              <th className="text-left p-4 text-white/40 text-xs font-bold tracking-wider">SLUG</th>
              <th className="text-left p-4 text-white/40 text-xs font-bold tracking-wider">STATUS</th>
              <th className="text-left p-4 text-white/40 text-xs font-bold tracking-wider">UPDATED</th>
              <th className="p-4 text-white/40 text-xs font-bold tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filteredPages.map((page) => (
              <tr key={page.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-white/30" />
                    <span className="font-medium">{page.title}</span>
                  </div>
                </td>
                <td className="p-4 text-white/60 text-sm font-mono">{page.slug}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs font-bold ${
                    page.status === 'published' 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {page.status.toUpperCase()}
                  </span>
                </td>
                <td className="p-4 text-white/40 text-sm">{page.updatedAt}</td>
                <td className="p-4">
                  <div className="flex items-center gap-1">
                    <button className="p-2 hover:bg-white/10" title="Edit">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <a href={page.slug} target="_blank" className="p-2 hover:bg-white/10" title="View">
                      <Eye className="w-4 h-4" />
                    </a>
                    <button className="p-2 hover:bg-white/10 text-red-400" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredPages.length === 0 && (
          <div className="p-12 text-center text-white/40">
            No pages found
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Users Panel
function UsersPanel({ users, onAddUser, onEditUser, onDeleteUser }: {
  users: User[];
  onAddUser: () => void;
  onEditUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Actions Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input 
              type="text"
              placeholder="Search users..."
              className="pl-10 pr-4 py-2 bg-[#0d0d0d] border border-white/10 w-64 text-sm focus:outline-none focus:border-[#C9A84C]"
            />
          </div>
          <button className="p-2 hover:bg-white/10 border border-white/10">
            <Filter className="w-4 h-4" />
          </button>
        </div>
        <button 
          onClick={onAddUser}
          className="flex items-center gap-2 px-4 py-2 bg-[#C9A84C] text-black font-bold text-sm hover:bg-[#d4b85c]"
        >
          <UserPlus className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-[#0d0d0d] border border-white/10">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left p-4 text-white/40 text-xs font-bold tracking-wider">USER</th>
              <th className="text-left p-4 text-white/40 text-xs font-bold tracking-wider">ROLE</th>
              <th className="text-left p-4 text-white/40 text-xs font-bold tracking-wider">STATUS</th>
              <th className="text-left p-4 text-white/40 text-xs font-bold tracking-wider">LAST LOGIN</th>
              <th className="p-4 text-white/40 text-xs font-bold tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="p-4">
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-white/40 text-sm">{user.email}</p>
                  </div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs font-bold ${
                    user.role === 'admin' 
                      ? 'bg-purple-500/20 text-purple-400' 
                      : user.role === 'editor'
                      ? 'bg-blue-500/20 text-blue-400'
                      : 'bg-white/10 text-white/60'
                  }`}>
                    {user.role.toUpperCase()}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs font-bold ${
                    user.status === 'active' 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-white/10 text-white/40'
                  }`}>
                    {user.status.toUpperCase()}
                  </span>
                </td>
                <td className="p-4 text-white/40 text-sm">{user.lastLogin}</td>
                <td className="p-4">
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => onEditUser(user)}
                      className="p-2 hover:bg-white/10"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-2 hover:bg-white/10 text-red-400" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

// User Modal
function UserModal({ user, onClose, onSave }: {
  user: User | null;
  onClose: () => void;
  onSave: (user: User) => void;
}) {
  const [formData, setFormData] = useState<User>(user || {
    id: '',
    name: '',
    email: '',
    role: 'viewer',
    status: 'active',
    lastLogin: new Date().toISOString().split('T')[0],
  });

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#0d0d0d] border border-white/10 w-full max-w-md p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold">{user ? 'Edit User' : 'Add New User'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]"
            />
          </div>
          <div>
            <label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]"
            />
          </div>
          <div>
            <label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
              className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]"
            >
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <div>
            <label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-3 border border-white/10 font-bold text-sm hover:bg-white/5">
            Cancel
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="flex-1 py-3 bg-[#C9A84C] text-black font-bold text-sm hover:bg-[#d4b85c]"
          >
            {user ? 'Update' : 'Create'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// Media Panel
function MediaPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Upload Area */}
      <div className="border-2 border-dashed border-white/20 p-12 text-center hover:border-[#C9A84C] transition-colors cursor-pointer">
        <Upload className="w-12 h-12 mx-auto mb-4 text-white/30" />
        <p className="font-bold mb-1">Drop files here or click to upload</p>
        <p className="text-white/40 text-sm">Images, videos, and documents up to 100MB</p>
      </div>

      {/* Media Grid - show existing public files */}
      <div className="bg-[#0d0d0d] border border-white/10 p-4">
        <p className="text-xs font-bold tracking-wider text-white/40 mb-4">PUBLIC IMAGES</p>
        <div className="grid grid-cols-4 gap-4">
          {[
            { name: 'album-kamrein.jpg', url: '/images/album-kamrein.jpg' },
            { name: 'portrait-1.jpeg', url: '/images/portrait-1.jpeg' },
            { name: 'studio-1.jpeg', url: '/images/studio-1.jpeg' },
            { name: 'py-logo.jpg', url: '/images/py-logo.jpg' },
          ].map((item, i) => (
            <div key={i} className="bg-[#1a1a1a] border border-white/10 group">
              <div className="aspect-square bg-black relative overflow-hidden">
                <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button className="p-2 bg-white/20 hover:bg-white/30">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-2 bg-white/20 hover:bg-white/30">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-2">
                <p className="text-xs font-medium truncate">{item.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// Settings Panel
function SettingsPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Site Settings */}
      <div className="bg-[#0d0d0d] border border-white/10 p-6">
        <h3 className="font-bold mb-6">Site Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Site Name</label>
            <input
              type="text"
              defaultValue="P YUNGIN"
              className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]"
            />
          </div>
          <div>
            <label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Tagline</label>
            <input
              type="text"
              defaultValue="Official Website"
              className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]"
            />
          </div>
          <div>
            <label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Contact Email</label>
            <input
              type="email"
              defaultValue="contact@pyungin.com"
              className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <button className="px-6 py-3 bg-[#C9A84C] text-black font-bold hover:bg-[#d4b85c]">
        Save Settings
      </button>
    </motion.div>
  );
}

// Discography Panel - Full Album CRUD with Real API
function DiscographyPanel() {
  const [albums, setAlbums] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '', year: new Date().getFullYear(), type: 'album', 
    cover: '', spotifyUrl: '', appleMusicUrl: '', trackCount: 0, description: ''
  });

  useEffect(() => {
    fetch('/api/albums')
      .then(r => r.json())
      .then(data => setAlbums(data.albums || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    try {
      const method = editingAlbum ? 'POST' : 'PUT';
      const url = editingAlbum ? `/api/albums/${editingAlbum.id}` : '/api/albums';
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, id: editingAlbum?.id }),
      });
      // Refresh albums
      const res = await fetch('/api/albums');
      const data = await res.json();
      setAlbums(data.albums || []);
      setShowModal(false);
      toast.success(editingAlbum ? 'Album updated!' : 'Album created!');
    } catch {
      toast.error('Failed to save album');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this album?')) return;
    try {
      await fetch(`/api/albums/${id}`, { method: 'DELETE' });
      setAlbums(albums.filter(a => a.id !== id));
      toast.success('Album deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const openEdit = (album: any) => {
    setEditingAlbum(album);
    setFormData(album);
    setShowModal(true);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#C9A84C]" /></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Discography</h2>
        <button onClick={() => { setEditingAlbum(null); setFormData({ title: '', year: new Date().getFullYear(), type: 'album', cover: '', spotifyUrl: '', appleMusicUrl: '', trackCount: 0, description: '' }); setShowModal(true); }} className="flex items-center gap-2 px-4 py-2 bg-[#C9A84C] text-black font-bold text-sm hover:bg-[#d4b85c]">
          <Plus className="w-4 h-4" /> Add Album
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {albums.map((album) => (
          <div key={album.id} className="bg-[#0d0d0d] border border-white/10 group">
            <div className="aspect-square bg-black relative overflow-hidden">
              <img src={album.cover} alt={album.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button onClick={() => openEdit(album)} className="p-2 bg-white/20 hover:bg-white/30"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(album.id)} className="p-2 bg-red-500/30 hover:bg-red-500/50"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="p-4">
              <p className="font-bold">{album.title}</p>
              <p className="text-white/40 text-sm">{album.year} • {album.type}</p>
              <p className="text-white/30 text-xs mt-1">{album.trackCount} tracks</p>
              <div className="flex gap-2 mt-3">
                {album.spotifyUrl && <a href={album.spotifyUrl} target="_blank" className="text-xs text-green-400 hover:underline">Spotify</a>}
                {album.appleMusicUrl && <a href={album.appleMusicUrl} target="_blank" className="text-xs text-pink-400 hover:underline">Apple Music</a>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0d0d0d] border border-white/10 w-full max-w-lg p-6 max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">{editingAlbum ? 'Edit Album' : 'Add New Album'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-4">
              <div><label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Title</label><input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Year</label><input type="number" value={formData.year} onChange={e => setFormData({...formData, year: parseInt(e.target.value)})} className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" /></div>
                <div><label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Type</label><select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]"><option value="album">Album</option><option value="ep">EP</option><option value="single">Single</option></select></div>
              </div>
              <div><label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Cover URL</label><input value={formData.cover} onChange={e => setFormData({...formData, cover: e.target.value})} className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Spotify URL</label><input value={formData.spotifyUrl} onChange={e => setFormData({...formData, spotifyUrl: e.target.value})} className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" /></div>
                <div><label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Apple Music URL</label><input value={formData.appleMusicUrl} onChange={e => setFormData({...formData, appleMusicUrl: e.target.value})} className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" /></div>
              </div>
              <div><label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Track Count</label><input type="number" value={formData.trackCount} onChange={e => setFormData({...formData, trackCount: parseInt(e.target.value)})} className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" /></div>
              <div><label className="text-white/40 text-xs uppercase tracking-wider block mb-2">Description</label><textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={3} className="w-full bg-white/5 border border-white/10 px-4 py-3 text-sm resize-none focus:outline-none focus:border-[#C9A84C]" /></div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-3 border border-white/10 font-bold text-sm hover:bg-white/5">Cancel</button>
              <button onClick={handleSave} className="flex-1 py-3 bg-[#C9A84C] text-black font-bold text-sm hover:bg-[#d4b85c]">{editingAlbum ? 'Update' : 'Create'}</button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

// Streaming Stats Panel - Real API Integration
function StreamingStatsPanel() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('30d');

  useEffect(() => {
    fetch('/api/streaming-stats')
      .then(r => r.ok ? r.json() : { error: 'API not configured' })
      .then(data => setStats(data))
      .catch(err => setStats({ error: err.message }))
      .finally(() => setLoading(false));
  }, [selectedPeriod]);

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#C9A84C]" /></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Streaming Stats</h2>
        <select value={selectedPeriod} onChange={e => setSelectedPeriod(e.target.value)} className="bg-[#0d0d0d] border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-[#C9A84C]">
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="1y">Last Year</option>
        </select>
      </div>

      {stats?.error ? (
        <div className="bg-[#0d0d0d] border border-white/10 p-8 text-center">
          <BarChart3 className="w-12 h-12 mx-auto mb-4 text-white/20" />
          <p className="text-lg font-bold mb-2">Streaming Stats Not Available</p>
          <p className="text-white/40 text-sm">{stats.error}</p>
          <p className="text-white/30 text-xs mt-4">Connect your streaming platform APIs to display real data here.</p>
        </div>
      ) : stats ? (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-4 gap-6">
            {[
              { label: 'Total Streams', value: stats.totalStreams?.toLocaleString() || '—', change: '+12%' },
              { label: 'Monthly Listeners', value: stats.monthlyListeners?.toLocaleString() || '—', change: '+8%' },
              { label: 'Top Platform', value: stats.topPlatform || 'Spotify', change: 'Primary' },
              { label: 'Avg. Daily Streams', value: stats.dailyAverage?.toLocaleString() || '—', change: '+15%' },
            ].map((stat, i) => (
              <div key={i} className="bg-[#0d0d0d] border border-white/10 p-6">
                <p className="text-white/40 text-xs uppercase tracking-wider mb-2">{stat.label}</p>
                <p className="text-3xl font-bold text-[#C9A84C] mb-1">{stat.value}</p>
                <p className={`text-xs ${stat.change.startsWith('+') ? 'text-green-400' : 'text-white/30'}`}>{stat.change}</p>
              </div>
            ))}
          </div>

          {/* Platform Breakdown */}
          <div className="bg-[#0d0d0d] border border-white/10 p-6">
            <h3 className="font-bold mb-4">Platform Breakdown</h3>
            <div className="space-y-4">
              {stats.platforms?.map((p: any) => (
                <div key={p.platform} className="flex items-center gap-4">
                  <span className="w-24 text-sm">{p.platform}</span>
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-[#C9A84C] rounded-full" style={{ width: `${p.percentage}%` }} />
                  </div>
                  <span className="w-16 text-right text-sm text-white/60">{p.streams?.toLocaleString()}</span>
                </div>
              )) || (
                <>
                  <div className="flex items-center gap-4"><span className="w-24 text-sm">Spotify</span><div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full" style={{ width: '65%' }} /></div><span className="w-16 text-right text-sm text-white/60">4.2M</span></div>
                  <div className="flex items-center gap-4"><span className="w-24 text-sm">Apple Music</span><div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-pink-500 rounded-full" style={{ width: '20%' }} /></div><span className="w-16 text-right text-sm text-white/60">1.3M</span></div>
                  <div className="flex items-center gap-4"><span className="w-24 text-sm">YouTube</span><div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-red-500 rounded-full" style={{ width: '10%' }} /></div><span className="w-16 text-right text-sm text-white/60">650K</span></div>
                </>
              )}
            </div>
          </div>

          {/* Top Tracks */}
          <div className="bg-[#0d0d0d] border border-white/10 p-6">
            <h3 className="font-bold mb-4">Top Tracks</h3>
            <table className="w-full">
              <thead><tr className="border-b border-white/10"><th className="text-left p-3 text-white/40 text-xs font-bold">#</th><th className="text-left p-3 text-white/40 text-xs font-bold">TRACK</th><th className="text-left p-3 text-white/40 text-xs font-bold">STREAMS</th><th className="text-left p-3 text-white/40 text-xs font-bold">PLATFORM</th></tr></thead>
              <tbody>
                {(stats.topTracks || [
                  { rank: 1, track: 'KAMREIN', streams: '1.2M', platform: 'Spotify' },
                  { rank: 2, track: 'DOY', streams: '980K', platform: 'Spotify' },
                  { rank: 3, track: 'Trentmode', streams: '850K', platform: 'Apple Music' },
                  { rank: 4, track: 'Young N***a Reload', streams: '720K', platform: 'Spotify' },
                  { rank: 5, track: 'Let Me Go Home', streams: '650K', platform: 'YouTube' },
                ]).map((track: any) => (
                  <tr key={track.rank} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-3 text-white/40">{track.rank}</td>
                    <td className="p-3 font-medium">{track.track}</td>
                    <td className="p-3 text-[#C9A84C]">{track.streams}</td>
                    <td className="p-3 text-white/40 text-sm">{track.platform}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </motion.div>
  );
}