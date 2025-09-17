import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  User, 
  Phone, 
  Settings, 
  Trophy, 
  FileText, 
  Heart, 
  Moon, 
  Sun,
  LogOut,
  ArrowLeft,
  Edit,
  ChevronRight,
  Shield,
  HelpCircle,
  Star
} from 'lucide-react';

export const ProfileScreen = () => {
  const { state, dispatch } = useApp();
  const { user, theme, myIssues } = state;
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    setShowLogoutConfirm(false);
  };

  const toggleTheme = () => {
    dispatch({ type: 'TOGGLE_THEME' });
  };

  const goBack = () => {
    dispatch({ type: 'SET_SCREEN', payload: 'home' });
  };

  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const resolvedIssues = myIssues.filter(issue => issue.status === 'resolved').length;
  const totalVotes = myIssues.reduce((sum, issue) => sum + issue.votes, 0);

  const userStats = [
    {
      label: 'Total Reports',
      value: user.totalReports || myIssues.length,
      icon: FileText,
      color: 'text-blue-600'
    },
    {
      label: 'Resolved Issues',
      value: resolvedIssues,
      icon: Trophy,
      color: 'text-green-600'
    },
    {
      label: 'Community Votes',
      value: totalVotes,
      icon: Heart,
      color: 'text-red-500'
    }
  ];

  const menuItems = [
    {
      label: 'Edit Profile',
      icon: Edit,
      action: () => dispatch({ type: 'SET_SCREEN', payload: 'edit-profile' }),
      description: 'Update your personal information'
    },
    {
      label: 'Privacy & Security',
      icon: Shield,
      action: () => dispatch({ type: 'SET_SCREEN', payload: 'privacy' }),
      description: 'Manage your privacy settings'
    },
    {
      label: 'Help & Support',
      icon: HelpCircle,
      action: () => dispatch({ type: 'SET_SCREEN', payload: 'chatbot' }),
      description: 'Get help and contact support'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <Button variant="ghost" size="sm" onClick={goBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="font-semibold">Profile</h1>
          <Button variant="ghost" size="sm" onClick={toggleTheme}>
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6 pb-24">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-blue-100 text-blue-600 text-xl">
                    {user.name ? getUserInitials(user.name) : <User className="w-8 h-8" />}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-xl font-semibold">{user.name || 'Guest User'}</h2>
                  {user.phone && (
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                      <Phone className="w-4 h-4 mr-1" />
                      {user.phone}
                    </div>
                  )}
                  {user.isGuest && (
                    <Badge variant="secondary" className="mt-2">
                      Guest Account
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* User Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Trophy className="w-5 h-5 mr-2" />
                Your Impact
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {userStats.map((stat, index) => {
                  const IconComponent = stat.icon;
                  return (
                    <div key={index} className="text-center">
                      <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-50 mb-2`}>
                        <IconComponent className={`w-6 h-6 ${stat.color}`} />
                      </div>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-xs text-gray-600">{stat.label}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Badges */}
        {user.badges && user.badges.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="w-5 h-5 mr-2" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {user.badges.map((badge, index) => (
                    <Badge key={index} variant="outline" className="bg-yellow-50 border-yellow-200 text-yellow-800">
                      {badge}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Menu Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="space-y-3"
        >
          {menuItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4" onClick={item.action}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="bg-gray-50 rounded-full p-2">
                        <IconComponent className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="text-sm text-gray-600">{item.description}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="space-y-3"
        >
          <Button 
            variant="outline" 
            className="w-full justify-start" 
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'my-issues' })}
          >
            <FileText className="w-4 h-4 mr-2" />
            View My Reports
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full justify-start" 
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'gamification' })}
          >
            <Trophy className="w-4 h-4 mr-2" />
            View Achievements
          </Button>
        </motion.div>

        {/* Logout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          {!showLogoutConfirm ? (
            <Button 
              variant="outline" 
              className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50"
              onClick={() => setShowLogoutConfirm(true)}
            >
              <LogOut className="w-4 h-4 mr-2" />
              {user.isGuest ? 'Exit Guest Mode' : 'Logout'}
            </Button>
          ) : (
            <Alert>
              <LogOut className="w-4 h-4" />
              <AlertDescription>
                Are you sure you want to {user.isGuest ? 'exit guest mode' : 'logout'}?
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="destructive" onClick={handleLogout}>
                    Yes, {user.isGuest ? 'Exit' : 'Logout'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setShowLogoutConfirm(false)}>
                    Cancel
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </motion.div>

        {/* App Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="text-center text-sm text-gray-500 pt-4 border-t border-gray-200"
        >
          <p>CivicReport v1.0</p>
          <p>Making communities better, together</p>
        </motion.div>
      </div>
    </div>
  );
};