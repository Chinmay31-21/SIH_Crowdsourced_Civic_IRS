import React from 'react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { 
  Home, 
  Bell, 
  User, 
  Settings,
  Search,
  Mic,
  MapPin
} from 'lucide-react';

// Create the Indian government logo with Ashoka Chakra
const LogoComponent = () => (
  <div className="w-10 h-10 bg-gradient-to-b from-[#ff5c00] via-white to-[#006911] rounded-full flex items-center justify-center border-2 border-white relative">
    {/* Ashoka Chakra */}
    <div className="w-6 h-6 relative">
      <svg viewBox="0 0 24 24" className="w-full h-full">
        {/* Outer ring */}
        <circle cx="12" cy="12" r="10" fill="none" stroke="#000080" strokeWidth="0.8"/>
        {/* Inner ring */}
        <circle cx="12" cy="12" r="6" fill="none" stroke="#000080" strokeWidth="0.6"/>
        {/* Center dot */}
        <circle cx="12" cy="12" r="1" fill="#000080"/>
        {/* 24 spokes */}
        {Array.from({ length: 24 }, (_, i) => {
          const angle = (i * 15) * (Math.PI / 180);
          const x1 = 12 + 6 * Math.cos(angle);
          const y1 = 12 + 6 * Math.sin(angle);
          const x2 = 12 + 10 * Math.cos(angle);
          const y2 = 12 + 10 * Math.sin(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#000080"
              strokeWidth="0.3"
            />
          );
        })}
      </svg>
    </div>
  </div>
);

export const TopHeader = () => {
  const { state, dispatch } = useApp();
  const { user, notifications } = state;

  const handleNavigation = (screen: string) => {
    dispatch({ type: 'SET_SCREEN', payload: screen });
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <div className="bg-[#250072] text-white">
      {/* Top navigation bar */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo section */}
          <div className="flex items-center space-x-3">
            <LogoComponent />
            <div>
              <h1 className="font-bold text-sm">IRS</h1>
              <p className="text-xs opacity-90">Issue Reporting System</p>
              <p className="text-xs opacity-75">By Government of India</p>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center space-x-1 text-right">
            <MapPin className="w-4 h-4" />
            <div>
              <p className="text-xs font-bold">Pandra, Ranchi</p>
              <p className="text-xs opacity-75">Jharkhand, India</p>
            </div>
          </div>
        </div>

        {/* Navigation icons */}
        <div className="flex items-center justify-center space-x-6 mt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleNavigation('home')}
            className="text-white hover:bg-white/20 flex flex-col items-center space-y-1 p-2"
          >
            <Home className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleNavigation('notifications')}
            className="text-white hover:bg-white/20 flex flex-col items-center space-y-1 p-2 relative"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </span>
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleNavigation('profile')}
            className="text-white hover:bg-white/20 flex flex-col items-center space-y-1 p-2"
          >
            <User className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleNavigation('profile')}
            className="text-white hover:bg-white/20 flex flex-col items-center space-y-1 p-2"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Main title section */}
      <div className="bg-white text-black px-4 py-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-black mb-4">IRS.gov.in</h1>
          
          {/* Search bar */}
          <div className="relative max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-black" />
              <Input
                placeholder="Search issues, track reports..."
                className="pl-10 pr-12 py-3 rounded-full border border-black focus:border-black bg-white text-black placeholder:text-gray-500"
              />
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 hover:bg-gray-100"
              >
                <Mic className="w-4 h-4 text-black" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};