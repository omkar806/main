import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { useAuthBootstrap } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import { AuroraBackground } from '../components/anim/AuroraBackground';
import { SpotlightCard } from '../components/anim/SpotlightCard';
import { Marquee } from '../components/anim/Marquee';
import { AnimatedGradientText } from '../components/anim/AnimatedGradientText';
import { LiquidEther } from '../components/anim/LiquidEther';

export default function Home() {
  useAuthBootstrap();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const quickActions = [
    {
      title: 'User Management',
      description: 'Manage your account and view permissions',
      icon: 'person',
      color: 'indigo',
      onClick: () => navigate('/user-management')
    },
    {
      title: 'Profile Settings',
      description: 'Update your personal information',
      icon: 'settings',
      color: 'blue',
      onClick: () => navigate('/profile')
    },
    ...(user?.role === 'admin' ? [
      {
        title: 'Admin Users',
        description: 'Manage user accounts and roles',
        icon: 'admin_panel_settings',
        color: 'purple',
        onClick: () => navigate('/admin/users')
      },
      {
        title: 'Invite Users',
        description: 'Send invitations to new users',
        icon: 'person_add',
        color: 'green',
        onClick: () => navigate('/admin/invite')
      },
      {
        title: 'System Audit',
        description: 'View system activity logs',
        icon: 'visibility',
        color: 'orange',
        onClick: () => navigate('/admin/audit')
      }
    ] : [])
  ];
  
  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Hero Section */}
        <div className="relative h-80 w-full rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-black/5 dark:bg-neutral-900/40 backdrop-blur-md shadow-sm dark:shadow-none transition-colors">
          <LiquidEther
            blobCount={8}
            intensity={2.5}
            autoSpeed={0.8}
            autoIntensity={3.0}
            colors={['#3b82f6','#8b5cf6','#ec4899','#f472b6','#06b6d4','#10b981']}
            blur={15}
            className="absolute inset-0 z-0"
            mouseForce={30}
            cursorSize={150}
          />
          {/* Light mode soft overlay to prevent dark washout from animation */}
          <div className="absolute inset-0 bg-white/10 dark:bg-transparent pointer-events-none z-10" />
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-5 p-6 z-20">
            <AnimatedGradientText className="text-4xl md:text-5xl lg:text-6xl text-center bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-blue-600 dark:from-indigo-400 dark:via-fuchsia-400 dark:to-blue-400 bg-clip-text text-transparent drop-shadow-[0_2px_6px_rgba(0,0,0,0.15)] dark:drop-shadow-[0_0_12px_rgba(255,255,255,0.12)]">
              Welcome to Portal
            </AnimatedGradientText>
            <p className="text-neutral-700 dark:text-neutral-300 text-lg max-w-2xl mx-auto text-center font-medium">
              Hi {user?.full_name || user?.email}
            </p>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm max-w-xl mx-auto text-center">
              Your secure portal for user management, team collaboration, and system administration.
            </p>
            <Marquee
              className="w-full"
              items={[
                'Fast & Secure',
                'OAuth2 Authentication',
                'Role-Based Access Control',
                'Real-time Audit Logs',
                'Team Management',
                'Modern Interface'
              ]}
            />
          </div>
        </div>
        
        {/* Quick Actions Grid */}
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2 text-neutral-900 dark:text-white">
              <span className="material-icons text-indigo-600 dark:text-indigo-400">dashboard</span>
              Quick Actions
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400">Get started with the most common tasks</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={action.onClick}
                className="p-6 rounded-lg transition-all duration-200 text-left group border bg-white/70 hover:bg-white/90 border-neutral-200 hover:border-neutral-300 dark:bg-neutral-900/40 dark:hover:bg-neutral-900/60 dark:border-neutral-800 dark:hover:border-neutral-700 backdrop-blur-sm"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    action.color === 'indigo' ? 'bg-indigo-600/20 text-indigo-400' :
                    action.color === 'blue' ? 'bg-blue-600/20 text-blue-400' :
                    action.color === 'purple' ? 'bg-purple-600/20 text-purple-400' :
                    action.color === 'green' ? 'bg-green-600/20 text-green-400' :
                    action.color === 'orange' ? 'bg-orange-600/20 text-orange-400' :
                    'bg-neutral-600/20 text-neutral-400'
                  } group-hover:scale-110 transition-transform`}>
                    <span className="material-icons text-xl">{action.icon}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-neutral-800 dark:text-neutral-200 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                      {action.description}
                    </p>
                  </div>
                  <span className="material-icons text-neutral-400 dark:text-neutral-600 group-hover:text-neutral-600 dark:group-hover:text-neutral-400 transition-colors">
                    arrow_forward
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
        
        {/* Features Overview */}
        <AuroraBackground className="p-8 rounded-2xl">
          <div className="text-center mb-8">
            <h3 className="text-xl font-bold mb-2 flex items-center justify-center gap-2 text-neutral-900 dark:text-white">
              <span className="material-icons text-indigo-600 dark:text-indigo-400">star</span>
              Platform Features
            </h3>
            <p className="text-neutral-600 dark:text-neutral-400">Built with modern technologies for optimal performance</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <SpotlightCard>
              <div className="flex items-center gap-2 mb-2">
                <span className="material-icons text-indigo-500 dark:text-indigo-400">speed</span>
                <h4 className="font-semibold text-neutral-800 dark:text-neutral-100">Blazing Fast</h4>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">Vite + React Query + code splitting keep things snappy.</p>
            </SpotlightCard>
            <SpotlightCard>
              <div className="flex items-center gap-2 mb-2">
                <span className="material-icons text-green-500 dark:text-green-400">security</span>
                <h4 className="font-semibold text-neutral-800 dark:text-neutral-100">Secure Auth</h4>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">OAuth2 with automatic token refresh & protected routes.</p>
            </SpotlightCard>
            <SpotlightCard>
              <div className="flex items-center gap-2 mb-2">
                <span className="material-icons text-blue-500 dark:text-blue-400">analytics</span>
                <h4 className="font-semibold text-neutral-800 dark:text-neutral-100">Observability</h4>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">Comprehensive tracing & metrics for monitoring.</p>
            </SpotlightCard>
            <SpotlightCard>
              <div className="flex items-center gap-2 mb-2">
                <span className="material-icons text-purple-500 dark:text-purple-400">verified_user</span>
                <h4 className="font-semibold text-neutral-800 dark:text-neutral-100">RBAC Ready</h4>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">Role-based access control integrated throughout.</p>
            </SpotlightCard>
          </div>
        </AuroraBackground>
        
        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border bg-white/70 border-neutral-200 dark:bg-neutral-900/40 dark:border-neutral-800 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-icons text-green-400">check_circle</span>
              <h4 className="font-medium text-neutral-800 dark:text-neutral-200">System Status</h4>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">All services operational</p>
          </div>
          <div className="p-4 rounded-lg border bg-white/70 border-neutral-200 dark:bg-neutral-900/40 dark:border-neutral-800 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-icons text-blue-400">account_circle</span>
              <h4 className="font-medium text-neutral-800 dark:text-neutral-200">Your Role</h4>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 capitalize">{user?.role || 'User'}</p>
          </div>
          <div className="p-4 rounded-lg border bg-white/70 border-neutral-200 dark:bg-neutral-900/40 dark:border-neutral-800 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-icons text-indigo-400">access_time</span>
              <h4 className="font-medium text-neutral-800 dark:text-neutral-200">Last Login</h4>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">Just now</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}