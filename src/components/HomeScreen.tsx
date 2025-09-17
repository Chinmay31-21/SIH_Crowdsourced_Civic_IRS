import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  Camera, 
  Search, 
  TrendingUp, 
  MapPin, 
  ThumbsUp, 
  Clock, 
  Bell,
  Settings,
  User,
  Sun,
  Moon,
  LogOut
} from 'lucide-react';
import apiService, { mockIssues } from '../services/mockApi';

const statusColors = {
  submitted: 'bg-yellow-100 text-yellow-800',
  verified: 'bg-blue-100 text-blue-800', 
  assigned: 'bg-purple-100 text-purple-800',
  'in-progress': 'bg-orange-100 text-orange-800',
  resolved: 'bg-green-100 text-green-800'
};

export const HomeScreen = () => {
  const { state, dispatch } = useApp();
  const { user, issues, nearbyIssues, theme } = state;

  useEffect(() => {
    loadIssues();
  }, []);

  const loadIssues = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const fetchedIssues = await apiService.getIssues();
      dispatch({ type: 'SET_ISSUES', payload: fetchedIssues });
    } catch (error) {
      console.error('Failed to load issues:', error);
      // Use mock data as fallback
      dispatch({ type: 'SET_ISSUES', payload: mockIssues });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const handleVote = async (issueId: string, increment: boolean) => {
    try {
      await apiService.voteOnIssue(issueId, increment ? 'up' : 'down');
      dispatch({ type: 'VOTE_ISSUE', payload: { id: issueId, increment } });
    } catch (error) {
      console.error('Failed to vote:', error);
    }
  };

  const toggleTheme = () => {
    dispatch({ type: 'TOGGLE_THEME' });
    document.documentElement.classList.toggle('dark');
  };

  const navigateTo = (screen: string) => {
    dispatch({ type: 'SET_SCREEN', payload: screen });
  };

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const topVotedIssues = [...issues]
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 3);

  return (
    <div className="bg-white min-h-screen">
      <div className="px-4 py-6 space-y-6 pb-24">
        {/* Welcome section */}
        <div className="text-center mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            {getGreeting()}, {user?.name || 'Citizen'}!
          </h2>
          <p className="text-gray-600">Ready to make a difference in your community?</p>
        </div>
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Report Issue CTA */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="md:col-span-2"
          >
            <Button
              onClick={() => navigateTo('report-flow')}
              size="lg"
              className="w-full h-24 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white flex-col space-y-2"
            >
              <Camera className="w-6 h-6" />
              <span>Report an Issue</span>
            </Button>
          </motion.div>

          <Button
            onClick={() => navigateTo('issues')}
            variant="outline"
            size="lg"
            className="h-24 flex-col space-y-2"
          >
            <TrendingUp className="w-6 h-6" />
            <span>Browse Issues</span>
          </Button>

          <Button
            onClick={() => navigateTo('my-issues')}
            variant="outline"
            size="lg"
            className="h-24 flex-col space-y-2"
          >
            <User className="w-6 h-6" />
            <span>My Reports</span>
          </Button>
        </div>

        {/* Secondary Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button
            onClick={() => navigateTo('achievements')}
            variant="outline"
            className="h-16 flex-col space-y-1"
          >
            <span className="text-lg">🏆</span>
            <span className="text-sm">Achievements</span>
          </Button>

          <Button
            onClick={() => navigateTo('chatbot')}
            variant="outline"
            className="h-16 flex-col space-y-1"
          >
            <Settings className="w-5 h-5" />
            <span className="text-sm">Get Help</span>
          </Button>

          <Button
            onClick={() => navigateTo('notifications')}
            variant="outline"
            className="h-16 flex-col space-y-1 relative"
          >
            <Bell className="w-5 h-5" />
            <span className="text-sm">Notifications</span>
            {state.notifications.filter(n => !n.read).length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </Button>

          <Button
            onClick={() => navigateTo('issues')}
            variant="outline"
            className="h-16 flex-col space-y-1"
          >
            <MapPin className="w-5 h-5" />
            <span className="text-sm">Community</span>
          </Button>
        </div>

        {/* Stats Cards */}
        {!user?.isGuest && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{user?.totalReports || 0}</div>
                <div className="text-sm text-gray-600">Reports Filed</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{user?.badges.length || 0}</div>
                <div className="text-sm text-gray-600">Badges Earned</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{issues.filter(i => i.status === 'resolved').length}</div>
                <div className="text-sm text-gray-600">Issues Resolved</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">{issues.filter(i => i.status === 'in-progress').length}</div>
                <div className="text-sm text-gray-600">In Progress</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Nearby Issues */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="w-5 h-5" />
              <span>Nearby Issues</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {nearbyIssues.length === 0 ? (
              <div className="text-center py-8">
                <ImageWithFallback 
                  src="https://images.unsplash.com/photo-1650282123596-caedce4ddd9d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb3Zlcm5tZW50JTIwYnVpbGRpbmclMjBjaXZpYyUyMGNlbnRlcnxlbnwxfHx8fDE3NTc5NTc4NDZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Civic Center"
                  className="w-24 h-24 mx-auto rounded-lg opacity-50 mb-4"
                />
                <p className="text-gray-500">No nearby issues found</p>
                <p className="text-sm text-gray-400 mt-2">Be the first to report an issue in your area!</p>
              </div>
            ) : (
              nearbyIssues.map((issue) => (
                <motion.div
                  key={issue.id}
                  whileHover={{ scale: 1.01 }}
                  className="border rounded-lg p-4 hover:bg-accent/50 cursor-pointer transition-colors"
                  onClick={() => navigateTo(`issue-detail-${issue.id}`)}
                >
                  <div className="flex space-x-4">
                    {issue.image && (
                      <ImageWithFallback
                        src={issue.image}
                        alt={issue.title}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between">
                        <h4 className="font-medium line-clamp-1">{issue.title}</h4>
                        <Badge className={statusColors[issue.status]}>
                          {issue.status.replace('-', ' ')}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">{issue.description}</p>
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center space-x-1">
                            <ThumbsUp className="w-3 h-3" />
                            <span>{issue.votes}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{issue.createdAt}</span>
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleVote(issue.id, !issue.hasVoted);
                          }}
                          className={`p-1 ${issue.hasVoted ? 'text-blue-600' : 'text-gray-400'}`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Most Voted Issues */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Trending Issues</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {topVotedIssues.map((issue, index) => (
              <motion.div
                key={issue.id}
                whileHover={{ scale: 1.01 }}
                className="border rounded-lg p-4 hover:bg-accent/50 cursor-pointer transition-colors"
                onClick={() => navigateTo(`issue-detail-${issue.id}`)}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                    #{index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">{issue.title}</h4>
                    <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                      <span className="flex items-center space-x-1">
                        <ThumbsUp className="w-3 h-3" />
                        <span>{issue.votes} votes</span>
                      </span>
                      <span>{issue.department}</span>
                    </div>
                  </div>
                  <Badge className={statusColors[issue.status]}>
                    {issue.status.replace('-', ' ')}
                  </Badge>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};