'use client';

import React from 'react';
import { NavigationShell } from '@/components/layout/NavigationShell';
import { SplashScreen } from '@/components/onboarding/SplashScreen';
import { EmergencySOSView } from '@/components/sos/EmergencySOSView';

export default function SosPage() {
  return (
    <>
      <SplashScreen />
      <NavigationShell>
        <EmergencySOSView />
      </NavigationShell>
    </>
  );
}
