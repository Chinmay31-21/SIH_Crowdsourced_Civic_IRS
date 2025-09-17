import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  ArrowLeft, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  ThumbsUp,
  MessageCircle,
  Calendar,
  Filter,
  Search,
  BarChart3
} from 'lucide-react';

const statusColors = {
  submitted: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  verified: 'bg-blue-100 text-blue-800 border-blue-200', 
  assigned: 'bg-purple-100 text-purple-800 border-purple-200',
  'in-progress': 'bg-orange-100 text-orange-800 border-orange-200',
  resolved: 'bg-green-100 text-green-800 border-green-200'
};

const statusIcons = {
  submitted: FileText,
  verified: CheckCircle,
  assigned: AlertCircle,
  'in-progress': Clock,
  resolved: CheckCircle
};

export const MyIssuesScreen = () => {
  const { state, dispatch } = useApp();
  const { issues, user } = state;
  const [activeTab, setActiveTab] = useState('all');

  // Filter issues by current user
  const myIssues = issues.filter(issue => issue.userId === user?.id);
  
  const pendingIssues = myIssues.filter(issue => 
    ['submitted', 'verified', 'assigned'].includes(issue.status)
  );
  
  const inProgressIssues = myIssues.filter(issue => 
    issue.status === 'in-progress'
  );
  
  const resolvedIssues = myIssues.filter(issue => 
    issue.status === 'resolved'
  );

  const getIssuesByTab = () => {
    switch (activeTab) {
      case 'pending': return pendingIssues;
      case 'in-progress': return inProgressIssues;
      case 'resolved': return resolvedIssues;
      default: return myIssues;
    }
  };

  const getDaysRemaining = (deadline?: string) => {
    if (!deadline) return null;
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatsData = () => {
    return [
      {
        label: 'Total Reports',
        value: myIssues.length,
        icon: FileText,
        color: 'text-blue-600'
      },
      {
        label: 'Pending',
        value: pendingIssues.length,
        icon: Clock,
        color: 'text-yellow-600'
      },
      {
        label: 'In Progress',
        value: inProgressIssues.length,
        icon: AlertCircle,
        color: 'text-orange-600'
      },
      {
        label: 'Resolved',
        value: resolvedIssues.length,
        icon: CheckCircle,
        color: 'text-green-600'
      }
    ];
  };

  const currentIssues = getIssuesByTab();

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
                <FileText className="w-5 h-5 text-blue-600" />
                <h1 className="font-semibold">My Reports</h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Search className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Filter className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {getStatsData().map((stat) => {
            const IconComponent = stat.icon;
            
            return (
              <Card key={stat.label}>
                <CardContent className="p-4 text-center">
                  <div className={`w-8 h-8 mx-auto mb-2 rounded-full bg-gray-100 flex items-center justify-center`}>
                    <IconComponent className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* User Progress */}
        {!user?.isGuest && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5" />
                <span>Your Impact</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span>Community Contributor Level</span>
                <Badge variant="secondary">Level {Math.floor(myIssues.length / 3) + 1}</Badge>
              </div>
              <Progress 
                value={(myIssues.length % 3) * 33.33} 
                className="h-3"
              />
              <p className="text-sm text-gray-600">
                {3 - (myIssues.length % 3)} more reports to reach the next level
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">
                    {myIssues.reduce((sum, issue) => sum + issue.votes, 0)}
                  </div>
                  <div className="text-sm text-gray-600">Total Votes Received</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">
                    {resolvedIssues.length}
                  </div>
                  <div className="text-sm text-gray-600">Issues Resolved</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Issues Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All ({myIssues.length})</TabsTrigger>
            <TabsTrigger value="pending">Pending ({pendingIssues.length})</TabsTrigger>
            <TabsTrigger value="in-progress">In Progress ({inProgressIssues.length})</TabsTrigger>
            <TabsTrigger value="resolved">Resolved ({resolvedIssues.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            {activeTab === 'all' && (
              currentIssues.length === 0 ? (
                /* Empty State */
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <div className="bg-gray-100 rounded-full p-6 mb-4">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="font-semibold mb-2">No reports yet</h3>
                    <p className="text-gray-600 text-center mb-6">
                      Start making a difference by reporting your first civic issue
                    </p>
                    <Button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'report-flow' })}>
                      Report Your First Issue
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                /* Issues List */
                <div className="space-y-4">
                  {currentIssues.map((issue) => {
                    const StatusIcon = statusIcons[issue.status];
                    const daysRemaining = getDaysRemaining(issue.deadline);
                    
                    return (
                      <motion.div
                        key={issue.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.01 }}
                        className="border rounded-lg p-4 hover:bg-accent/50 cursor-pointer transition-colors"
                        onClick={() => dispatch({ type: 'SET_SCREEN', payload: `issue-detail-${issue.id}` })}
                      >
                        <div className="flex space-x-4">
                          {/* Issue Image */}
                          {issue.image && (
                            <ImageWithFallback
                              src={issue.image}
                              alt={issue.title}
                              className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                            />
                          )}
                          
                          {/* Issue Content */}
                          <div className="flex-1 space-y-3">
                            {/* Header */}
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h3 className="font-medium line-clamp-1 mb-1">{issue.title}</h3>
                                <p className="text-sm text-gray-600 line-clamp-2">{issue.description}</p>
                              </div>
                              <Badge className={`${statusColors[issue.status]} border ml-4`}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {issue.status.replace('-', ' ')}
                              </Badge>
                            </div>

                            {/* Progress Bar */}
                            {issue.status !== 'resolved' && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600">Progress</span>
                                  <span className="font-medium">{issue.progress}%</span>
                                </div>
                                <Progress value={issue.progress} className="h-2" />
                              </div>
                            )}

                            {/* Footer Info */}
                            <div className="flex items-center justify-between text-sm text-gray-500">
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center space-x-1">
                                  <ThumbsUp className="w-3 h-3" />
                                  <span>{issue.votes}</span>
                                </span>
                                <span className="flex items-center space-x-1">
                                  <MessageCircle className="w-3 h-3" />
                                  <span>{issue.comments?.length || 0}</span>
                                </span>
                                <span>Reported {issue.createdAt}</span>
                              </div>
                              
                              {daysRemaining !== null && issue.status !== 'resolved' && (
                                <div className={`flex items-center space-x-1 ${
                                  daysRemaining < 5 ? 'text-red-600' : 'text-gray-500'
                                }`}>
                                  <Calendar className="w-3 h-3" />
                                  <span>
                                    {daysRemaining > 0 ? `${daysRemaining}d left` : 'Overdue'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )
            )}
          </TabsContent>

          <TabsContent value="pending" className="mt-6">
            {activeTab === 'pending' && (
              currentIssues.length === 0 ? (
                /* Empty State */
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <div className="bg-gray-100 rounded-full p-6 mb-4">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="font-semibold mb-2">No pending reports</h3>
                    <p className="text-gray-600 text-center mb-6">
                      You don't have any pending reports at the moment
                    </p>
                  </CardContent>
                </Card>
              ) : (
                /* Issues List */
                <div className="space-y-4">
                  {currentIssues.map((issue) => {
                    const StatusIcon = statusIcons[issue.status];
                    const daysRemaining = getDaysRemaining(issue.deadline);
                    
                    return (
                      <motion.div
                        key={issue.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.01 }}
                        className="border rounded-lg p-4 hover:bg-accent/50 cursor-pointer transition-colors"
                        onClick={() => dispatch({ type: 'SET_SCREEN', payload: `issue-detail-${issue.id}` })}
                      >
                        <div className="flex space-x-4">
                          {/* Issue Image */}
                          {issue.image && (
                            <ImageWithFallback
                              src={issue.image}
                              alt={issue.title}
                              className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                            />
                          )}
                          
                          {/* Issue Content */}
                          <div className="flex-1 space-y-3">
                            {/* Header */}
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h3 className="font-medium line-clamp-1 mb-1">{issue.title}</h3>
                                <p className="text-sm text-gray-600 line-clamp-2">{issue.description}</p>
                              </div>
                              <Badge className={`${statusColors[issue.status]} border ml-4`}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {issue.status.replace('-', ' ')}
                              </Badge>
                            </div>

                            {/* Progress Bar */}
                            {issue.status !== 'resolved' && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600">Progress</span>
                                  <span className="font-medium">{issue.progress}%</span>
                                </div>
                                <Progress value={issue.progress} className="h-2" />
                              </div>
                            )}

                            {/* Footer Info */}
                            <div className="flex items-center justify-between text-sm text-gray-500">
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center space-x-1">
                                  <ThumbsUp className="w-3 h-3" />
                                  <span>{issue.votes}</span>
                                </span>
                                <span className="flex items-center space-x-1">
                                  <MessageCircle className="w-3 h-3" />
                                  <span>{issue.comments?.length || 0}</span>
                                </span>
                                <span>Reported {issue.createdAt}</span>
                              </div>
                              
                              {daysRemaining !== null && issue.status !== 'resolved' && (
                                <div className={`flex items-center space-x-1 ${
                                  daysRemaining < 5 ? 'text-red-600' : 'text-gray-500'
                                }`}>
                                  <Calendar className="w-3 h-3" />
                                  <span>
                                    {daysRemaining > 0 ? `${daysRemaining}d left` : 'Overdue'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )
            )}
          </TabsContent>

          <TabsContent value="in-progress" className="mt-6">
            {activeTab === 'in-progress' && (
              currentIssues.length === 0 ? (
                /* Empty State */
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <div className="bg-gray-100 rounded-full p-6 mb-4">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="font-semibold mb-2">No in progress reports</h3>
                    <p className="text-gray-600 text-center mb-6">
                      You don't have any in progress reports at the moment
                    </p>
                  </CardContent>
                </Card>
              ) : (
                /* Issues List */
                <div className="space-y-4">
                  {currentIssues.map((issue) => {
                    const StatusIcon = statusIcons[issue.status];
                    const daysRemaining = getDaysRemaining(issue.deadline);
                    
                    return (
                      <motion.div
                        key={issue.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.01 }}
                        className="border rounded-lg p-4 hover:bg-accent/50 cursor-pointer transition-colors"
                        onClick={() => dispatch({ type: 'SET_SCREEN', payload: `issue-detail-${issue.id}` })}
                      >
                        <div className="flex space-x-4">
                          {/* Issue Image */}
                          {issue.image && (
                            <ImageWithFallback
                              src={issue.image}
                              alt={issue.title}
                              className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                            />
                          )}
                          
                          {/* Issue Content */}
                          <div className="flex-1 space-y-3">
                            {/* Header */}
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h3 className="font-medium line-clamp-1 mb-1">{issue.title}</h3>
                                <p className="text-sm text-gray-600 line-clamp-2">{issue.description}</p>
                              </div>
                              <Badge className={`${statusColors[issue.status]} border ml-4`}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {issue.status.replace('-', ' ')}
                              </Badge>
                            </div>

                            {/* Progress Bar */}
                            {issue.status !== 'resolved' && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600">Progress</span>
                                  <span className="font-medium">{issue.progress}%</span>
                                </div>
                                <Progress value={issue.progress} className="h-2" />
                              </div>
                            )}

                            {/* Footer Info */}
                            <div className="flex items-center justify-between text-sm text-gray-500">
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center space-x-1">
                                  <ThumbsUp className="w-3 h-3" />
                                  <span>{issue.votes}</span>
                                </span>
                                <span className="flex items-center space-x-1">
                                  <MessageCircle className="w-3 h-3" />
                                  <span>{issue.comments?.length || 0}</span>
                                </span>
                                <span>Reported {issue.createdAt}</span>
                              </div>
                              
                              {daysRemaining !== null && issue.status !== 'resolved' && (
                                <div className={`flex items-center space-x-1 ${
                                  daysRemaining < 5 ? 'text-red-600' : 'text-gray-500'
                                }`}>
                                  <Calendar className="w-3 h-3" />
                                  <span>
                                    {daysRemaining > 0 ? `${daysRemaining}d left` : 'Overdue'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )
            )}
          </TabsContent>

          <TabsContent value="resolved" className="mt-6">
            {activeTab === 'resolved' && (
              currentIssues.length === 0 ? (
                /* Empty State */
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <div className="bg-gray-100 rounded-full p-6 mb-4">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="font-semibold mb-2">No resolved reports</h3>
                    <p className="text-gray-600 text-center mb-6">
                      You don't have any resolved reports at the moment
                    </p>
                  </CardContent>
                </Card>
              ) : (
                /* Issues List */
                <div className="space-y-4">
                  {currentIssues.map((issue) => {
                    const StatusIcon = statusIcons[issue.status];
                    const daysRemaining = getDaysRemaining(issue.deadline);
                    
                    return (
                      <motion.div
                        key={issue.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.01 }}
                        className="border rounded-lg p-4 hover:bg-accent/50 cursor-pointer transition-colors"
                        onClick={() => dispatch({ type: 'SET_SCREEN', payload: `issue-detail-${issue.id}` })}
                      >
                        <div className="flex space-x-4">
                          {/* Issue Image */}
                          {issue.image && (
                            <ImageWithFallback
                              src={issue.image}
                              alt={issue.title}
                              className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                            />
                          )}
                          
                          {/* Issue Content */}
                          <div className="flex-1 space-y-3">
                            {/* Header */}
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h3 className="font-medium line-clamp-1 mb-1">{issue.title}</h3>
                                <p className="text-sm text-gray-600 line-clamp-2">{issue.description}</p>
                              </div>
                              <Badge className={`${statusColors[issue.status]} border ml-4`}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {issue.status.replace('-', ' ')}
                              </Badge>
                            </div>

                            {/* Progress Bar */}
                            {issue.status !== 'resolved' && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600">Progress</span>
                                  <span className="font-medium">{issue.progress}%</span>
                                </div>
                                <Progress value={issue.progress} className="h-2" />
                              </div>
                            )}

                            {/* Footer Info */}
                            <div className="flex items-center justify-between text-sm text-gray-500">
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center space-x-1">
                                  <ThumbsUp className="w-3 h-3" />
                                  <span>{issue.votes}</span>
                                </span>
                                <span className="flex items-center space-x-1">
                                  <MessageCircle className="w-3 h-3" />
                                  <span>{issue.comments?.length || 0}</span>
                                </span>
                                <span>Reported {issue.createdAt}</span>
                              </div>
                              
                              {daysRemaining !== null && issue.status !== 'resolved' && (
                                <div className={`flex items-center space-x-1 ${
                                  daysRemaining < 5 ? 'text-red-600' : 'text-gray-500'
                                }`}>
                                  <Calendar className="w-3 h-3" />
                                  <span>
                                    {daysRemaining > 0 ? `${daysRemaining}d left` : 'Overdue'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};