'use client';

import React, { Suspense } from 'react';
import { SplitAuth, type DemoRole } from '@simplifypdf/ui';
import { useSearchParams } from 'next/navigation';

const LOGIN_ROLES: DemoRole[] = [
  {
    id: 'admin',
    label: 'Admin',
    badge: 'Admin HQ',
    email: 'admin@simplifypdf.com',
    password: 'Admin@2026!',
  },
  {
    id: 'free',
    label: 'Free User',
    badge: '50MB Tier',
    email: 'free@simplifypdf.com',
    password: 'FreeUser@2026!',
  },
  {
    id: 'paid',
    label: 'Paid User',
    badge: 'PRO 2GB',
    email: 'pro@simplifypdf.com',
    password: 'PaidPro@2026!',
  },
];

function LoginForm() {
  const searchParams = useSearchParams();
  const plan = searchParams?.get('plan');

  const handleLogin = (email: string, _password?: string, roleId?: string | null) => {
    if (roleId === 'admin' || email.toLowerCase().startsWith('admin@')) {
      window.location.href = 'http://localhost:3002';
      return;
    }
    if (roleId === 'paid' || plan === 'pro' || email.toLowerCase().startsWith('pro@')) {
      window.location.href = 'http://localhost:3001?plan=pro';
      return;
    }
    window.location.href = 'http://localhost:3001';
  };

  return (
    <div className="py-8 px-4 flex items-center justify-center">
      <SplitAuth
        demoRoles={LOGIN_ROLES}
        onSubmitEmail={(email, password, roleId) => handleLogin(email, password, roleId)}
        onGoogleSignIn={() => handleLogin('google@user.com')}
      />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-bold">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
