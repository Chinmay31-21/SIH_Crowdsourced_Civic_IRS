import React from 'react';
import { useApp } from '../context/AppContext';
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

export const MainContent = () => {
  const { state } = useApp();
  const { currentScreen } = state;

  // Issue detail screens
  if (currentScreen.startsWith('issue-detail-')) {
    const issueId = currentScreen.replace('issue-detail-', '');
    return (
      <div className="min-h-screen bg-white">
        <IssueDetailScreen issueId={issueId} />
      </div>
    );
  }

  // Main app screens
  const renderScreen = () => {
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
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {renderScreen()}
    </div>
  );
};