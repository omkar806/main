import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { StaggeredMenu } from '../anim/StaggeredMenu';
import { ThemeToggle } from '../ui/ThemeToggle';

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const adminMenuRef = useRef<HTMLDivElement>(null);

  // Handle clicking outside to close menus
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (adminMenuRef.current && !adminMenuRef.current.contains(event.target as Node)) {
        setShowAdminMenu(false);
      }
    };

    if (showUserMenu || showAdminMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showUserMenu, showAdminMenu]);

  // Close menus with Escape key for accessibility
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showUserMenu) setShowUserMenu(false);
        if (showAdminMenu) setShowAdminMenu(false);
      }
    };
    if (showUserMenu || showAdminMenu) {
      document.addEventListener('keydown', handleKey);
      return () => document.removeEventListener('keydown', handleKey);
    }
  }, [showUserMenu, showAdminMenu]);

  const isAdmin = user?.role === 'admin';
  const isActive = (path: string) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  const adminMenuItems = [
    { label: 'Users', link: '/admin/users', icon: 'group', description: 'Manage user accounts' },
    { label: 'Roles', link: '/admin/roles', icon: 'badge', description: 'Manage user roles' },
    { label: 'Invite User', link: '/admin/invite', icon: 'person_add', description: 'Send invitations' },
    { label: 'Audit Dashboard', link: '/admin/audit', icon: 'analytics', description: 'View system activities' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-950">
      {/* Added relative + high z-index so dropdowns sit above scrolling content */}
      <header className="relative z-50 flex items-center justify-between px-6 h-16 border-b border-neutral-200 dark:border-neutral-800/50 bg-white dark:bg-neutral-950 backdrop-blur-lg supports-[backdrop-filter]:bg-white/80 dark:supports-[backdrop-filter]:bg-neutral-950/80 shadow-sm">
        {/* Logo/Brand */}
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg group-hover:shadow-indigo-500/25 transition-all duration-200">
              <span className="material-icons text-white text-lg">rocket_launch</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl text-neutral-800 dark:text-neutral-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">Portal</span>
              <span className="text-xs px-2 py-1 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-600 dark:text-indigo-300 rounded-full border border-indigo-500/30">
                v1.0
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-6">
          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-2 text-sm">
            <Link 
              to="/" 
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${isActive('/') && location.pathname === '/' 
                ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20' 
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/50'}`}
            >
              <span className="material-icons text-lg">home</span>
              <span>Dashboard</span>
              {isActive('/') && location.pathname === '/' && (
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></div>
              )}
            </Link>
            {/* Personal Activity (non-admin) */}
            {!isAdmin && (
              <Link 
                to="/activity" 
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${isActive('/activity')
                  ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/50'}`}
              >
                <span className="material-icons text-lg">assignment</span>
                <span>Activity</span>
                {isActive('/activity') && (
                  <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></div>
                )}
              </Link>
            )}
            
            {isAdmin && (
              <div className="relative" ref={adminMenuRef}>
                <button
                  onClick={() => setShowAdminMenu(!showAdminMenu)}
                  aria-haspopup="true"
                  aria-expanded={showAdminMenu}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    isActive('/admin') || location.pathname.startsWith('/admin/') || showAdminMenu
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/50'
                  }`}
                >
                  <span className="material-icons text-lg">admin_panel_settings</span>
                  <span className="font-medium">Admin</span>
                  <svg className={`w-4 h-4 transition-transform duration-200 ${showAdminMenu ? 'rotate-180' : ''}`} fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
                {showAdminMenu && (
                  // Solid background + higher z-index to avoid being visually "faded" behind cards
                  <div className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-xl z-[100] overflow-hidden">
                    <div className="p-3">
                      <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-3 px-1">Admin Panel</div>
                      <div className="space-y-1">
                    {adminMenuItems.map((item) => (
                      <Link
                        key={item.link}
                        to={item.link}
                        onClick={() => setShowAdminMenu(false)}
                        className={`block px-3 py-3 text-sm rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800/50 transition-all duration-150 ${
                          isActive(item.link) ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20' : 'text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="material-icons text-lg flex-shrink-0 text-neutral-500 dark:text-neutral-400">{item.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">{item.label}</div>
                            <div className="text-xs text-neutral-500 dark:text-neutral-500 mt-0.5 truncate">{item.description}</div>
                          </div>
                          {isActive(item.link) && (
                            <div className="w-2 h-2 bg-indigo-600 dark:bg-indigo-400 rounded-full flex-shrink-0"></div>
                          )}
                        </div>
                      </Link>
                    ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button 
              onClick={() => setShowUserMenu(!showUserMenu)}
              aria-haspopup="true"
              aria-expanded={showUserMenu}
              className="flex items-center gap-3 px-4 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900/70 hover:bg-neutral-200 dark:hover:bg-neutral-800/70 transition-all duration-200 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 backdrop-blur-sm"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-sm text-white font-semibold shadow-lg">
                {user?.full_name ? user.full_name.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || '?'}
              </div>
              <div className="hidden md:block text-left min-w-0">
                <div className="text-sm font-medium text-neutral-800 dark:text-neutral-200 truncate">{user?.full_name || 'User'}</div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400 capitalize truncate">{user?.role || 'member'}</div>
              </div>
              <svg className={`w-4 h-4 text-neutral-600 dark:text-neutral-400 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>

            {showUserMenu && (
              <div className="absolute top-full right-0 mt-2 w-72 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-xl z-[100] overflow-hidden">
                {/* User Info Header */}
                <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 bg-gradient-to-r from-indigo-50 dark:from-indigo-500/10 to-purple-50 dark:to-purple-500/10">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-lg text-white font-semibold shadow-lg">
                      {user?.full_name ? user.full_name.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 truncate">{user?.full_name || 'User'}</div>
                      <div className="text-xs text-neutral-600 dark:text-neutral-400 truncate">{user?.email}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                          user?.role === 'admin' 
                            ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                            : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        }`}>
                          {user?.role}
                        </span>
                        <div className={`flex items-center gap-1 text-xs ${user?.is_active ? 'text-green-400' : 'text-red-400'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${user?.is_active ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          {user?.is_active ? 'Active' : 'Inactive'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Menu Items */}
                <div className="p-2">
                  <Link
                    to="/profile"
                    className="flex items-center gap-3 px-3 py-3 text-sm text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800/50 rounded-lg transition-all duration-150"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <span className="material-icons text-lg text-neutral-400">person</span>
                    <div>
                      <div className="font-medium">Profile Settings</div>
                      <div className="text-xs text-neutral-500">Manage your account</div>
                    </div>
                  </Link>
                  <div className="my-1 border-t border-neutral-800"></div>
                  <button
                    onClick={() => {logout(); setShowUserMenu(false);}}
                    className="w-full flex items-center gap-3 px-3 py-3 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/10 rounded-lg transition-all duration-150"
                  >
                    <span className="material-icons text-lg text-red-600 dark:text-red-400">logout</span>
                    <div className="text-left">
                      <div className="font-medium">Sign Out</div>
                      <div className="text-xs text-red-600/70 dark:text-red-400/70">End your session</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu (Staggered) */}
          <StaggeredMenu
            className="lg:hidden"
            items={[
              { label: 'Dashboard', link: '/' },
              ...(!isAdmin ? [{ label: 'Activity', link: '/activity' }] : []),
              ...(isAdmin ? [
                ...adminMenuItems.map(item => ({ label: item.label, link: item.link })),
              ] : []),
              { label: 'Logout', onClick: logout }
            ]}
            socialItems={[]}
            displaySocials={false}
            position="right"
            displayItemNumbering={false}
            changeMenuColorOnOpen={true}
            colors={['#1e1e24','#4f46e5']}
            accentColor="#4f46e5"
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 bg-gradient-to-br from-neutral-50 via-white to-neutral-100 dark:from-neutral-950 dark:via-neutral-950 dark:to-neutral-900 min-h-0 overflow-auto">
        {/* Breadcrumb */}
        <div className="mb-6">
          <nav className="flex items-center text-sm text-neutral-400">
            <Link 
              to="/" 
              className="flex items-center gap-1 hover:text-indigo-400 transition-colors"
            >
              <span className="material-icons text-sm">home</span>
              <span>Dashboard</span>
            </Link>
            {location.pathname !== '/' && (
              <>
                <span className="mx-3 text-neutral-600">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </span>
                <span className="text-neutral-300 font-medium capitalize">
                  {location.pathname.split('/').filter(Boolean).join(' › ').replace('admin › ', 'Admin › ')}
                </span>
              </>
            )}
          </nav>
        </div>
        
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>

    </div>
  );
};
