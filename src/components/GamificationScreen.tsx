import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { 
  ArrowLeft, 
  Trophy, 
  Star, 
  Award, 
  Target,
  TrendingUp,
  Users,
  Crown,
  Medal,
  Zap,
  CheckCircle,
  Camera,
  ThumbsUp,
  MessageCircle
} from 'lucide-react';

const badges = [
  {
    id: 'first_reporter',
    name: 'First Reporter',
    description: 'Submitted your first issue report',
    icon: Camera,
    earned: true,
    rarity: 'common',
    color: 'bg-blue-100 text-blue-600'
  },
  {
    id: 'community_hero',
    name: 'Community Hero',
    description: 'Received 10+ votes on your reports',
    icon: ThumbsUp,
    earned: true,
    rarity: 'rare',
    color: 'bg-purple-100 text-purple-600'
  },
  {
    id: 'problem_solver',
    name: 'Problem Solver',
    description: 'Had 5 issues successfully resolved',
    icon: CheckCircle,
    earned: false,
    rarity: 'epic',
    color: 'bg-green-100 text-green-600'
  },
  {
    id: 'civic_champion',
    name: 'Civic Champion',
    description: 'Reported 25+ issues in your community',
    icon: Trophy,
    earned: false,
    rarity: 'legendary',
    color: 'bg-yellow-100 text-yellow-600'
  },
  {
    id: 'social_catalyst',
    name: 'Social Catalyst',
    description: 'Engaged with 50+ community discussions',
    icon: MessageCircle,
    earned: false,
    rarity: 'rare',
    color: 'bg-pink-100 text-pink-600'
  },
  {
    id: 'sharp_eye',
    name: 'Sharp Eye',
    description: 'Consistently submit high-quality reports',
    icon: Target,
    earned: false,
    rarity: 'epic',
    color: 'bg-orange-100 text-orange-600'
  }
];

const leaderboard = [
  { 
    rank: 1, 
    name: 'Alex Chen', 
    points: 1250, 
    reports: 32, 
    resolved: 28,
    isCurrentUser: false
  },
  { 
    rank: 2, 
    name: 'Sarah Johnson', 
    points: 980, 
    reports: 25, 
    resolved: 22,
    isCurrentUser: false
  },
  { 
    rank: 3, 
    name: 'You', 
    points: 650, 
    reports: 12, 
    resolved: 8,
    isCurrentUser: true
  },
  { 
    rank: 4, 
    name: 'Mike Rodriguez', 
    points: 520, 
    reports: 15, 
    resolved: 12,
    isCurrentUser: false
  },
  { 
    rank: 5, 
    name: 'Emily Davis', 
    points: 480, 
    reports: 11, 
    resolved: 9,
    isCurrentUser: false
  }
];

const rarityColors = {
  common: 'border-gray-300 bg-gray-50',
  rare: 'border-purple-300 bg-purple-50',
  epic: 'border-orange-300 bg-orange-50',
  legendary: 'border-yellow-300 bg-yellow-50'
};

const rankIcons = {
  1: Crown,
  2: Medal,
  3: Award
};

export const GamificationScreen = () => {
  const { state, dispatch } = useApp();
  const { user, issues } = state;

  const userIssues = issues.filter(issue => issue.userId === user?.id);
  const resolvedIssues = userIssues.filter(issue => issue.status === 'resolved');
  const totalVotes = userIssues.reduce((sum, issue) => sum + issue.votes, 0);
  
  const currentLevel = Math.floor(userIssues.length / 5) + 1;
  const nextLevelProgress = (userIssues.length % 5) * 20;
  const pointsToNextLevel = 5 - (userIssues.length % 5);

  const earnedBadges = badges.filter(badge => badge.earned);
  const availableBadges = badges.filter(badge => !badge.earned);

  return (
    <div className="min-h-screen bg-background">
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
                <Trophy className="w-5 h-5 text-yellow-600" />
                <h1 className="font-semibold">Achievements</h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* User Progress Card */}
        <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold">Level {currentLevel}</h2>
                <p className="opacity-90">Community Contributor</p>
              </div>
              <div className="bg-white/20 rounded-full p-3">
                <Star className="w-8 h-8" />
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span>Progress to Level {currentLevel + 1}</span>
                <span>{nextLevelProgress}%</span>
              </div>
              <Progress value={nextLevelProgress} className="bg-white/20" />
              <p className="text-sm opacity-90">
                {pointsToNextLevel} more report{pointsToNextLevel !== 1 ? 's' : ''} to reach the next level
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-xl font-bold">{userIssues.length}</div>
                <div className="text-sm opacity-90">Reports Filed</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{totalVotes}</div>
                <div className="text-sm opacity-90">Votes Received</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{earnedBadges.length}</div>
                <div className="text-sm opacity-90">Badges Earned</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Earned Badges */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="w-5 h-5" />
              <span>Your Badges ({earnedBadges.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {earnedBadges.length === 0 ? (
              <div className="text-center py-8">
                <div className="bg-gray-100 rounded-full p-6 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <Award className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-600">No badges earned yet</p>
                <p className="text-sm text-gray-500 mt-1">Start reporting issues to earn your first badge!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {earnedBadges.map((badge) => {
                  const IconComponent = badge.icon;
                  
                  return (
                    <motion.div
                      key={badge.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.05 }}
                      className={`
                        border-2 rounded-lg p-4 transition-all
                        ${rarityColors[badge.rarity]}
                      `}
                    >
                      <div className="text-center">
                        <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${badge.color}`}>
                          <IconComponent className="w-6 h-6" />
                        </div>
                        <h3 className="font-medium mb-1">{badge.name}</h3>
                        <p className="text-xs text-gray-600 mb-2">{badge.description}</p>
                        <Badge variant="secondary" className="text-xs">
                          {badge.rarity}
                        </Badge>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Available Badges */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5" />
              <span>Unlock Next ({availableBadges.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableBadges.map((badge) => {
                const IconComponent = badge.icon;
                
                return (
                  <motion.div
                    key={badge.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`
                      border-2 border-dashed rounded-lg p-4 opacity-60 hover:opacity-80 transition-all
                      ${rarityColors[badge.rarity]}
                    `}
                  >
                    <div className="text-center">
                      <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${badge.color}`}>
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <h3 className="font-medium mb-1">{badge.name}</h3>
                      <p className="text-xs text-gray-600 mb-2">{badge.description}</p>
                      <Badge variant="outline" className="text-xs">
                        {badge.rarity}
                      </Badge>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Community Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Community Leaderboard</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {leaderboard.map((member) => {
                const RankIcon = rankIcons[member.rank as keyof typeof rankIcons];
                
                return (
                  <motion.div
                    key={member.rank}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: member.rank * 0.1 }}
                    className={`
                      flex items-center justify-between p-4 rounded-lg border transition-all
                      ${member.isCurrentUser 
                        ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-500/20' 
                        : 'bg-white hover:bg-gray-50'
                      }
                    `}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                        ${member.rank <= 3 
                          ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white' 
                          : 'bg-gray-100 text-gray-700'
                        }
                      `}>
                        {RankIcon ? (
                          <RankIcon className="w-4 h-4" />
                        ) : (
                          member.rank
                        )}
                      </div>
                      
                      <div>
                        <h4 className={`font-medium ${member.isCurrentUser ? 'text-blue-900' : ''}`}>
                          {member.name}
                          {member.isCurrentUser && (
                            <Badge variant="secondary" className="ml-2 text-xs">You</Badge>
                          )}
                        </h4>
                        <div className="text-sm text-gray-600">
                          {member.reports} reports • {member.resolved} resolved
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-bold text-lg">{member.points}</div>
                      <div className="text-sm text-gray-500">points</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Zap className="w-4 h-4 text-yellow-600" />
                <span className="font-medium">How to earn points:</span>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <div>• Submit a new issue: +50 points</div>
                <div>• Receive votes on your issue: +5 points per vote</div>
                <div>• Issue gets resolved: +100 points</div>
                <div>• Add helpful comments: +10 points</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-green-500 to-blue-600 text-white">
          <CardContent className="p-6 text-center">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-90" />
            <h3 className="text-xl font-bold mb-2">Keep Making a Difference!</h3>
            <p className="opacity-90 mb-4">
              Every report you submit helps make your community better. 
              Continue your journey to become a Civic Champion!
            </p>
            <Button 
              variant="secondary"
              onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'report-flow' })}
            >
              Report Another Issue
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};