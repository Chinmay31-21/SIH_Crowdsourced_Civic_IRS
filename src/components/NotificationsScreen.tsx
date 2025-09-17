import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  ArrowLeft, 
  Bell, 
  CheckCircle, 
  AlertCircle, 
  Info, 
  Settings,
  Trash2,
  Mail
} from 'lucide-react';

const notificationIcons = {
  success: CheckCircle,
  info: Info,
  warning: AlertCircle
};

const notificationColors = {
  success: 'text-green-600 bg-green-100',
  info: 'text-blue-600 bg-blue-100', 
  warning: 'text-orange-600 bg-orange-100'
};

export const NotificationsScreen = () => {
  const { state, dispatch } = useApp();
  const { notifications } = state;

  const markAsRead = (notificationId: string) => {
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: notificationId });
  };

  const markAllAsRead = () => {
    notifications.forEach(notification => {
      if (!notification.read) {
        dispatch({ type: 'MARK_NOTIFICATION_READ', payload: notification.id });
      }
    });
  };

  const deleteNotification = (notificationId: string) => {
    // In a real app, you'd dispatch a DELETE_NOTIFICATION action
    console.log('Delete notification:', notificationId);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Mock notifications if none exist
  const mockNotifications = notifications.length === 0 ? [
    {
      id: '1',
      title: 'Issue Status Update',
      message: 'Your pothole report (#1001) has been assigned to Public Works Department',
      type: 'info' as const,
      timestamp: '2024-01-15 10:30 AM',
      read: false
    },
    {
      id: '2', 
      title: 'Issue Resolved',
      message: 'Great news! Your streetlight report (#1002) has been marked as resolved',
      type: 'success' as const,
      timestamp: '2024-01-14 3:45 PM',
      read: false
    },
    {
      id: '3',
      title: 'Deadline Extended',
      message: 'The deadline for issue #1003 has been extended by 5 days due to weather conditions',
      type: 'warning' as const,
      timestamp: '2024-01-13 9:15 AM',
      read: true
    },
    {
      id: '4',
      title: 'New Achievement Unlocked',
      message: 'You\'ve earned the "Community Hero" badge for 10 votes on your reports!',
      type: 'success' as const,
      timestamp: '2024-01-12 2:20 PM',
      read: true
    }
  ] : notifications;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'home' })}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              
              <div className="flex items-center space-x-2">
                <Bell className="w-5 h-5 text-blue-600" />
                <h1 className="font-semibold">Notifications</h1>
                {unreadCount > 0 && (
                  <Badge variant="secondary">{unreadCount} new</Badge>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {unreadCount > 0 && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={markAllAsRead}
                >
                  Mark all read
                </Button>
              )}
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {mockNotifications.length === 0 ? (
          /* Empty State */
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="bg-gray-100 rounded-full p-6 mb-4">
                <Bell className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="font-semibold mb-2">No notifications yet</h3>
              <p className="text-gray-600 text-center mb-6">
                You'll receive updates here when there are changes to your reports or new community activities.
              </p>
              <Button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'home' })}>
                Return to Home
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* Notifications List */
          <div className="space-y-4">
            {mockNotifications.map((notification) => {
              const IconComponent = notificationIcons[notification.type];
              
              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.01 }}
                  className={`
                    border rounded-lg p-4 transition-all cursor-pointer
                    ${notification.read ? 'bg-white' : 'bg-blue-50 border-blue-200'}
                  `}
                  onClick={() => !notification.read && markAsRead(notification.id)}
                >
                  <div className="flex items-start space-x-4">
                    {/* Icon */}
                    <div className={`
                      flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center
                      ${notificationColors[notification.type]}
                    `}>
                      <IconComponent className="w-5 h-5" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className={`
                            font-medium mb-1
                            ${!notification.read ? 'text-gray-900' : 'text-gray-700'}
                          `}>
                            {notification.title}
                          </h4>
                          <p className={`
                            text-sm leading-relaxed
                            ${!notification.read ? 'text-gray-700' : 'text-gray-600'}
                          `}>
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-500 mt-2">
                            {notification.timestamp}
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center space-x-2 ml-4">
                          {!notification.read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notification.id);
                              }}
                              className="p-1 h-8 w-8"
                              title="Mark as read"
                            >
                              <Mail className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                            className="p-1 h-8 w-8 text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Unread Indicator */}
                  {!notification.read && (
                    <div className="absolute left-2 top-4 w-2 h-2 bg-blue-600 rounded-full" />
                  )}
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Notification Settings */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>Notification Preferences</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Issue Status Updates</h4>
                <p className="text-sm text-gray-600">Get notified when your reports change status</p>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4" />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Community Activity</h4>
                <p className="text-sm text-gray-600">Notifications about votes and comments on your reports</p>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4" />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Achievement Badges</h4>
                <p className="text-sm text-gray-600">Get notified when you earn new badges</p>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4" />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Deadline Reminders</h4>
                <p className="text-sm text-gray-600">Reminders about approaching resolution deadlines</p>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};