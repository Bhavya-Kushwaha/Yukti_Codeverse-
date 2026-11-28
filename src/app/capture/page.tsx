'use client';

import React from 'react';
import { NavigationShell } from '@/components/layout/NavigationShell';
import { SplashScreen } from '@/components/onboarding/SplashScreen';
import { CaptureView } from '@/components/capture/CaptureView';

export default function CapturePage() {
  return (
    <>
      <SplashScreen />
      <NavigationShell>
        <CaptureView />
      </NavigationShell>
    </>
  );
}
