'use client';

import React from 'react';
import { NavigationShell } from '@/components/layout/NavigationShell';
import { SplashScreen } from '@/components/onboarding/SplashScreen';
import { HowItWorksView } from '@/components/guide/HowItWorksView';

export default function HowItWorksPage() {
  return (
    <>
      <SplashScreen />
      <NavigationShell>
        <HowItWorksView />
      </NavigationShell>
    </>
  );
}
