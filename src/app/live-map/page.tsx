'use client';

import React from 'react';
import { NavigationShell } from '@/components/layout/NavigationShell';
import { SplashScreen } from '@/components/onboarding/SplashScreen';
import { MapView } from '@/components/map/MapView';

export default function LiveMapPage() {
  return (
    <>
      <SplashScreen />
      <NavigationShell>
        <MapView />
      </NavigationShell>
    </>
  );
}
