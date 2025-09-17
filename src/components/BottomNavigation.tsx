import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { 
  Newspaper, 
  Calendar, 
  FileText, 
  MessageCircle,
  Camera
} from 'lucide-react';

// Create tricolor gradient component for camera button
const TricolorGradient = () => (
  <div className="w-14 h-14 bg-gradient-to-b from-[#ff5c00] via-white to-[#006911] rounded-full flex items-center justify-center relative">
    <Camera className="w-6 h-6 text-black" />
  </div>
);

const navItems = [
  {
    id: 'news',
    label: 'News',
    icon: Newspaper,
    screen: 'issues'
  },
  {
    id: 'events',
    label: 'Events',
    icon: Calendar,
    screen: 'gamification'
  },
  {
    id: 'report',
    label: 'Report',
    icon: Camera,
    screen: 'report-flow',
    isSpecial: true
  },
  {
    id: 'my-reports',
    label: 'My Reports',
    icon: FileText,
    screen: 'my-issues'
  },
  {
    id: 'help',
    label: 'Help',
    icon: MessageCircle,
    screen: 'chatbot'
  }
];

export const BottomNavigation = () => {
  const { state, dispatch } = useApp();
  const { currentScreen, notifications } = state;

  const getActiveScreen = () => {
    if (currentScreen.startsWith('issue-detail-')) return 'issues';
    return currentScreen;
  };

  const activeScreen = getActiveScreen();
  const unreadNotifications = notifications.filter(n => !n.read).length;

  // Don't show bottom nav on certain screens
  const hideOnScreens = ['splash', 'onboarding', 'auth', 'report-flow', 'edit-profile'];
  if (hideOnScreens.some(screen => currentScreen.includes(screen))) {
    return null;
  }

  const handleNavigation = (screen: string) => {
    dispatch({ type: 'SET_SCREEN', payload: screen });
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#250072] px-4 py-3 z-50">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeScreen === item.screen;
            
            return (
              <motion.div
                key={item.id}
                whileTap={{ scale: 0.95 }}
                className="relative"
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleNavigation(item.screen)}
                  className={`
                    flex flex-col items-center space-y-1 p-3 h-auto min-w-0
                    ${item.isSpecial 
                      ? 'bg-transparent p-0 hover:bg-transparent' 
                      : 'text-white hover:bg-white/20'
                    }
                  `}
                >
                  {item.isSpecial ? (
                    <TricolorGradient />
                  ) : (
                    <>
                      <IconComponent className="w-5 h-5" />
                      <span className="text-xs font-medium">{item.label}</span>
                    </>
                  )}
                </Button>

                {/* Active indicator */}
                {isActive && !item.isSpecial && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-white rounded-full"
                  />
                )}

                {/* Notification badge */}
                {item.id === 'help' && unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};