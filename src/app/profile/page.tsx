'use client';

import React from 'react';
import { useCivic } from '@/context/CivicContext';
import { NavigationShell } from '@/components/layout/NavigationShell';
import { SplashScreen } from '@/components/onboarding/SplashScreen';
import { AuthGateModal } from '@/components/auth/AuthGateModal';
import { ProfileView } from '@/components/profile/ProfileView';

export default function ProfilePage() {
  const { userProfile } = useCivic();

  return (
    <>
      <SplashScreen />
      <NavigationShell>
        {userProfile.isAuthenticated ? (
          <ProfileView />
        ) : (
          <AuthGateModal featureLabel="Citizen Profile" />
        )}
      </NavigationShell>
    </>
  );
}
