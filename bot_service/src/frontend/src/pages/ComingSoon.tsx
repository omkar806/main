import React from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { useAuthBootstrap } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import { AuroraBackground } from '../components/anim/AuroraBackground';
import { SpotlightCard } from '../components/anim/SpotlightCard';
import { Marquee } from '../components/anim/Marquee';
import { AnimatedGradientText } from '../components/anim/AnimatedGradientText';
import LiquidEther from '../components/anim/LiquidEther';

export default function ComingSoon() {
  useAuthBootstrap();
  const { user } = useAuthStore();
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl py-14 space-y-16">
        <div className="relative h-80 w-full rounded-2xl overflow-hidden border border-neutral-800 mb-6 bg-neutral-900/40">
          <LiquidEther blobCount={7} intensity={1.25} autoSpeed={0.55} autoIntensity={1.8} colors={['#6366f1','#8b5cf6','#ec4899','#f472b6']} />
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-5 backdrop-blur-[2px]">
            <AnimatedGradientText className="text-5xl md:text-6xl drop-shadow-[0_0_12px_rgba(255,255,255,0.12)]">Coming Soon</AnimatedGradientText>
            <p className="text-neutral-300 text-sm max-w-xl mx-auto px-4 text-center">Hi {user?.email ?? 'there'}. The main application experience is under active development. Meanwhile you can manage users (if admin) using the navigation above.</p>
            <Marquee className="w-full" items={['Fast Iteration','Secure OAuth2','Observability','Scalable Infra','User Management','Invitations','Role Based Access']} />
          </div>
        </div>
        <AuroraBackground className="p-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <SpotlightCard>
              <h3 className="font-semibold mb-1">Blazing Fast</h3>
              <p className="text-xs text-neutral-400">Vite + React Query + code splitting keep things snappy.</p>
            </SpotlightCard>
            <SpotlightCard>
              <h3 className="font-semibold mb-1">Secure Auth</h3>
              <p className="text-xs text-neutral-400">Automatic token refresh & guarded routes.</p>
            </SpotlightCard>
            <SpotlightCard>
              <h3 className="font-semibold mb-1">Observability</h3>
              <p className="text-xs text-neutral-400">Tracing & metrics hooks available in backend.</p>
            </SpotlightCard>
            <SpotlightCard>
              <h3 className="font-semibold mb-1">RBAC Ready</h3>
              <p className="text-xs text-neutral-400">Role & scope checks integrated in endpoints.</p>
            </SpotlightCard>
          </div>
        </AuroraBackground>
        {/* Beams background demo removed */}
      </div>
    </DashboardLayout>
  );
}
