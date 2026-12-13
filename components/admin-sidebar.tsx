'use client';

import { motion } from 'framer-motion';
import { 
  LayoutDashboard, FileText, Users, Image, Settings, 
  ChevronLeft, ChevronRight, Calendar, Database,
  Music, BarChart3, MousePointer
} from 'lucide-react';

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discography', label: 'Discography', icon: Music },
  { id: 'streaming', label: 'Streaming Stats', icon: BarChart3 },
  { id: 'editor', label: 'Page Editor', icon: MousePointer },
  { id: 'pages', label: 'Pages', icon: FileText },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'subscribers', label: 'Subscribers', icon: Database },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'media', label: 'Media', icon: Image },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminSidebar({ activeTab, onTabChange, collapsed, onCollapsedChange }: AdminSidebarProps) {
  return (
    <motion.aside 
      initial={false}
      animate={{ width: collapsed ? 72 : 260 }}
      className="bg-[#0d0d0d] border-r border-white/10 flex flex-col h-full shrink-0"
    >
      {/* Logo */}
      <div className="h-14 border-b border-white/10 flex items-center px-4 justify-between">
        {!collapsed && (
          <span className="text-[#C9A84C] font-bold text-lg tracking-wide">CMS Admin</span>
        )}
        <button 
          onClick={() => onCollapsedChange(!collapsed)}
          className="p-2 hover:bg-white/10"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${
                isActive 
                  ? 'bg-[#C9A84C]/20 text-[#C9A84C] border-r-2 border-[#C9A84C]' 
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!collapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>
    </motion.aside>
  );
}