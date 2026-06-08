import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  ChevronDown, 
  User, 
  Settings, 
  LogOut,
  Calendar as CalendarIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) return null;

  // Role Badge Styling
  const roleColors = {
    admin: 'bg-red-950/40 text-red-400 border border-red-800/50',
    manager: 'bg-amber-950/40 text-amber-400 border border-amber-800/50',
    employee: 'bg-blue-950/40 text-blue-400 border border-blue-800/50'
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 backdrop-blur-md">
      {/* Search / Title Context */}
      <div className="flex items-center gap-4 pl-10 md:pl-0">
        <div className="hidden lg:flex items-center gap-2 text-sm text-slate-400 font-medium">
          <CalendarIcon className="h-4 w-4 text-blue-500" />
          <span>{formattedDate}</span>
        </div>
        <div className="lg:hidden text-slate-100 font-bold text-lg pl-2">
          EPMS
        </div>
      </div>

      {/* User Actions & Profile */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <button className="relative p-2 rounded-full text-slate-400 hover:bg-slate-900 hover:text-white transition duration-200 cursor-pointer">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-500" />
        </button>

        <div className="h-6 w-px bg-slate-800" />

        {/* Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 p-1 rounded-full md:rounded-lg hover:bg-slate-900 transition duration-200 cursor-pointer focus:outline-none"
          >
            <img
              src={currentUser.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
              alt={currentUser.name}
              className="h-8 w-8 rounded-full border border-slate-700 object-cover"
            />
            <div className="hidden md:flex flex-col text-left mr-1">
              <span className="text-sm font-semibold text-white leading-tight">{currentUser.name}</span>
              <span className={`self-start text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 mt-0.5 rounded ${roleColors[currentUser.role]}`}>
                {currentUser.role}
              </span>
            </div>
            <ChevronDown className="hidden md:block h-4 w-4 text-slate-500" />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-slate-800 bg-slate-950 p-2 shadow-xl shadow-black/80 ring-1 ring-black ring-opacity-5">
              <div className="px-3 py-2 border-b border-slate-900">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Signed in as</p>
                <p className="text-sm font-medium text-slate-200 truncate">{currentUser.email}</p>
                <p className="text-xs text-slate-400 truncate mt-0.5">{currentUser.designation || currentUser.department}</p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/settings');
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-900 hover:text-white transition duration-150 cursor-pointer"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  <span>My Profile</span>
                </button>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/settings');
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-900 hover:text-white transition duration-150 cursor-pointer"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  <span>Account Settings</span>
                </button>
              </div>

              <div className="border-t border-slate-900 py-1">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-950/20 transition duration-150 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
