import React, { Suspense } from 'react';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/AppContext';
import { SplashScreen } from './components/SplashScreen';
import { OnboardingFlow } from './components/OnboardingFlow';
import { AuthScreen } from './components/AuthScreen';

// Lazy load main app components to prevent timeout
const TopHeader = React.lazy(() => import('./components/TopHeader').then(module => ({ default: module.TopHeader })));
const MainContent = React.lazy(() => import('./components/MainContent').then(module => ({ default: module.MainContent })));
const BottomNavigation = React.lazy(() => import('./components/BottomNavigation').then(module => ({ default: module.BottomNavigation })));
const TricolorWave = React.lazy(() => import('./components/TricolorWave').then(module => ({ default: module.TricolorWave })));

const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-blue-50">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p className="mt-4 text-blue-700 font-medium">Loading CivicReport...</p>
    </div>
  </div>
);

const AppContent = () => {
  const { state } = useApp();
  const { currentScreen, hasSeenOnboarding, user } = state;

  // Handle initial routing - show these without the main layout
  if (currentScreen === 'splash') {
    return <SplashScreen />;
  }

  if (!hasSeenOnboarding && currentScreen === 'onboarding') {
    return <OnboardingFlow />;
  }

  if (!user && currentScreen === 'auth') {
    return <AuthScreen />;
  }

  // Main app layout with header and bottom navigation
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <div className="min-h-screen bg-white text-foreground">
        <TopHeader />
        <div className="relative bg-white min-h-screen pb-20">
          <MainContent />
        </div>
        <TricolorWave />
        <BottomNavigation />
      </div>
    </Suspense>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}