import React from 'react';
import { useApp } from '../context/AppContext';
import { SplashScreen } from './SplashScreen';
import { OnboardingFlow } from './OnboardingFlow';
import { AuthScreen } from './AuthScreen';
import { HomeScreen } from './HomeScreen';
import { ReportIssueFlow } from './ReportIssueFlow';
import { IssueDetailScreen } from './IssueDetailScreen';
import { ChatbotScreen } from './ChatbotScreen';
import { NotificationsScreen } from './NotificationsScreen';
import { MyIssuesScreen } from './MyIssuesScreen';
import { GamificationScreen } from './GamificationScreen';
import { IssueFeedScreen } from './IssueFeedScreen';
import { ProfileScreen } from './ProfileScreen';
import { EditProfileScreen } from './EditProfileScreen';

export const Navigation = () => {
  try {
    const { state } = useApp();
    const { currentScreen, hasSeenOnboarding, user } = state;

    console.log('Current screen:', currentScreen); // Debug log

    // Handle initial routing
    if (currentScreen === 'splash') {
      return <SplashScreen />;
    }

    if (!hasSeenOnboarding && currentScreen === 'onboarding') {
      return <OnboardingFlow />;
    }

    if (!user && currentScreen === 'auth') {
      return <AuthScreen />;
    }

    // Issue detail screens
    if (currentScreen.startsWith('issue-detail-')) {
      const issueId = currentScreen.replace('issue-detail-', '');
      return <IssueDetailScreen issueId={issueId} />;
    }

    // Main app screens
    switch (currentScreen) {
      case 'home':
        return <HomeScreen />;
      case 'report-flow':
        return <ReportIssueFlow />;
      case 'issues':
      case 'issue-feed':
        return <IssueFeedScreen />;
      case 'my-issues':
        return <MyIssuesScreen />;
      case 'notifications':
        return <NotificationsScreen />;
      case 'gamification':
      case 'achievements':
        return <GamificationScreen />;
      case 'chatbot':
      case 'help':
        return <ChatbotScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'edit-profile':
        return <EditProfileScreen />;
      case 'onboarding':
        return <OnboardingFlow />;
      case 'auth':
        return <AuthScreen />;
      default:
        return <HomeScreen />;
    }
  } catch (error) {
    console.error('Navigation error:', error);
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
          <p className="text-gray-600">Please refresh the page</p>
        </div>
      </div>
    );
  }
};