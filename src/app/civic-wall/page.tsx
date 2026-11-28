'use client';

import React from 'react';
import { useCivic } from '@/context/CivicContext';
import { NavigationShell } from '@/components/layout/NavigationShell';
import { SplashScreen } from '@/components/onboarding/SplashScreen';
import { AuthGateModal } from '@/components/auth/AuthGateModal';
import { CivicWallView } from '@/components/feed/CivicWallView';

export default function CivicWallPage() {
  const { userProfile, guestMode } = useCivic();

  return (
    <>
      <SplashScreen />
      <NavigationShell>
        {userProfile.isAuthenticated || guestMode ? (
          <CivicWallView />
        ) : (
          <AuthGateModal featureLabel="Civic Wall" allowGuest />
        )}
      </NavigationShell>
    </>
  );
}
