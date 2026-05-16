import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Receipt, PieChart, Wallet, Menu, X, 
  Sun, Moon, Settings as SettingsIcon 
} from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useUser } from '../../context/UserContext';
import { cn } from '../ui/Button';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { userName } = useUser();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Transactions', path: '/expenses', icon: Receipt },
    { name: 'Analytics', path: '/analytics', icon: PieChart },
    { name: 'Budget', path: '/budget', icon: Wallet },
  ];

  const closeSidebar = () => setIsOpen(false);
  const initials = userName
    ? userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'U';
  const displayName = userName || 'User';

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 rounded-xl p-2.5 glass border border-color shadow-lg md:hidden text-body hover:bg-bg-input transition-all active:scale-95"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar Content */}
      <aside
        className={cn(
          "fixed top-4 bottom-4 left-4 z-40 w-64 rounded-2xl transform border border-color sidebar-bg backdrop-blur-3xl shadow-xl transition-all duration-300 ease-in-out md:translate-x-0 flex flex-col overflow-hidden",
          isOpen ? "translate-x-0" : "-translate-x-[120%]"
        )}
      >
        {/* Brand Logo */}
        <div className="flex h-20 items-center px-6 mt-4 md:mt-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
              <div className="w-3 h-3 bg-white rounded-sm rotate-45" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-body leading-none uppercase">Finance</h1>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary leading-none mt-1">Update</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto py-4 px-3">
          <div className="mb-4 px-3 text-[10px] font-bold uppercase tracking-widest text-muted-t">
            Overview
          </div>
          <nav className="space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === '/'}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  cn(
                    "group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 overflow-hidden",
                    isActive
                      ? "text-primary"
                      : "text-sub hover:text-body hover:bg-bg-input"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Active Background Pill */}
                    {isActive && (
                      <div className="absolute inset-0 bg-primary/10 rounded-xl" />
                    )}
                    {/* Active Left Border Glow */}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3/5 bg-primary rounded-r-full shadow-lg" />
                    )}
                    
                    <link.icon className={cn(
                      "h-5 w-5 relative z-10 transition-colors duration-200",
                      isActive ? "text-primary" : "text-muted-t group-hover:text-sub"
                    )} />
                    <span className="relative z-10 tracking-wide">{link.name}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Actions Area */}
        <div className="p-4 mt-auto space-y-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold text-sub hover:text-body hover:bg-bg-input transition-all duration-200"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-primary" />
                <span>Dark Mode</span>
              </>
            )}
          </button>

          {/* User Profile / Settings Link */}
          <button
            onClick={() => { navigate('/settings'); closeSidebar(); }}
            className="w-full p-3 rounded-xl bg-bg-input border border-color flex items-center gap-3 hover:border-primary/30 transition-all cursor-pointer text-left group"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-inner group-hover:scale-105 transition-transform">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-body truncate">{displayName}</p>
              <p className="text-[10px] font-semibold text-muted-t truncate uppercase">Settings</p>
            </div>
            <SettingsIcon className="h-4 w-4 text-muted-t shrink-0 group-hover:rotate-45 transition-transform" />
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
