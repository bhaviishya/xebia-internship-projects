import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FolderKanban, 
  CalendarRange, 
  Star, 
  Settings, 
  LogOut,
  Menu,
  X,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  if (!currentUser) return null;

  const toggleSidebar = () => setIsOpen(!isOpen);

  // Define navigation links by role
  const links = {
    admin: [
      { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/admin/employees', label: 'Employees', icon: Users },
      { path: '/admin/projects', label: 'Projects', icon: FolderKanban },
      { path: '/admin/attendance', label: 'Attendance', icon: CalendarRange },
      { path: '/admin/reviews', label: 'Reviews', icon: Star },
    ],
    manager: [
      { path: '/manager', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/manager/projects', label: 'Projects', icon: FolderKanban },
      { path: '/manager/attendance', label: 'Team Attendance', icon: CalendarRange },
      { path: '/manager/reviews', label: 'Review Team', icon: Star },
    ],
    employee: [
      { path: '/employee', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/employee/attendance', label: 'My Attendance', icon: CalendarRange },
      { path: '/employee/reviews', label: 'My Reviews', icon: Star },
    ],
  };

  // Dynamically resolve shown navigation based on active URL namespace, normalizing to lowercase and trimming
  let activeRoleSection = (currentUser.role || 'employee').trim().toLowerCase();
  if (location.pathname.startsWith('/admin')) {
    activeRoleSection = 'admin';
  } else if (location.pathname.startsWith('/manager')) {
    activeRoleSection = 'manager';
  } else if (location.pathname.startsWith('/employee')) {
    activeRoleSection = 'employee';
  }

  const navItems = links[activeRoleSection] || [];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-950 border-r border-slate-800 text-slate-300 w-64">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-900">
        <div className="p-2 bg-blue-600 rounded-lg text-white shadow-lg shadow-blue-500/30">
          <Briefcase className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wider text-white">EPMS Portal</h1>
          <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">{activeRoleSection} Space</span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin' || item.path === '/manager' || item.path === '/employee'}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                ${isActive 
                  ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500 pl-3' 
                  : 'hover:bg-slate-900 hover:text-white border-l-4 border-transparent'
                }
              `}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="pt-6 my-4 border-t border-slate-900">
          <NavLink
            to="/settings"
            onClick={() => setIsOpen(false)}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive 
                ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500 pl-3' 
                : 'hover:bg-slate-900 hover:text-white border-l-4 border-transparent'
              }
            `}
          >
            <Settings className="h-5 w-5 flex-shrink-0" />
            <span>Settings</span>
          </NavLink>
        </div>
      </nav>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/50">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-red-950/20 hover:text-red-400 text-slate-400 transition-all duration-200 cursor-pointer"
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Menu Toggle Button */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer Sidebar */}
      <div
        className={`md:hidden fixed inset-y-0 left-0 z-40 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out`}
      >
        <SidebarContent />
      </div>

      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={toggleSidebar}
          className="md:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
        />
      )}

      {/* Desktop Persistent Sidebar */}
      <div className="hidden md:block h-full flex-shrink-0">
        <SidebarContent />
      </div>
    </>
  );
};

export default Sidebar;
