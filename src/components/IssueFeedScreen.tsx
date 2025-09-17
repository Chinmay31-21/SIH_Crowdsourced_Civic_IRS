import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  TrendingUp, 
  Clock, 
  MapPin, 
  ThumbsUp,
  MessageCircle,
  Calendar,
  SlidersHorizontal,
  Grid3X3,
  List
} from 'lucide-react';
import type { Issue } from '../context/AppContext';

const statusColors = {
  submitted: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  verified: 'bg-blue-100 text-blue-800 border-blue-200', 
  assigned: 'bg-purple-100 text-purple-800 border-purple-200',
  'in-progress': 'bg-orange-100 text-orange-800 border-orange-200',
  resolved: 'bg-green-100 text-green-800 border-green-200'
};

const departments = [
  'All Departments',
  'Public Works',
  'Electrical Services', 
  'Environmental Services',
  'Parks & Recreation',
  'Traffic & Transportation',
  'Water & Sanitation'
];

export const IssueFeedScreen = () => {
  const { state, dispatch } = useApp();
  const { issues } = state;
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All Departments');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [activeTab, setActiveTab] = useState('all');

  // Filter and sort issues
  const getFilteredIssues = () => {
    let filtered = [...issues];

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(issue =>
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.id.includes(searchQuery)
      );
    }

    // Filter by department
    if (selectedDepartment !== 'All Departments') {
      filtered = filtered.filter(issue => issue.department === selectedDepartment);
    }

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(issue => issue.status === selectedStatus);
    }

    // Filter by tab
    switch (activeTab) {
      case 'trending':
        filtered = filtered.filter(issue => issue.votes >= 10);
        break;
      case 'recent':
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        filtered = filtered.filter(issue => new Date(issue.createdAt) >= weekAgo);
        break;
      case 'resolved':
        filtered = filtered.filter(issue => issue.status === 'resolved');
        break;
    }

    // Sort issues
    switch (sortBy) {
      case 'votes':
        filtered.sort((a, b) => b.votes - a.votes);
        break;
      case 'recent':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'progress':
        filtered.sort((a, b) => b.progress - a.progress);
        break;
      default:
        break;
    }

    return filtered;
  };

  const handleVote = async (issueId: string, increment: boolean) => {
    // In a real app, you'd call an API here
    dispatch({ type: 'VOTE_ISSUE', payload: { id: issueId, increment } });
  };

  const getDaysAgo = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = today.getTime() - date.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const filteredIssues = getFilteredIssues();

  const IssueCard = ({ issue }: { issue: Issue }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      className="border rounded-lg p-4 hover:bg-accent/50 cursor-pointer transition-colors"
      onClick={() => dispatch({ type: 'SET_SCREEN', payload: `issue-detail-${issue.id}` })}
    >
      <div className={`flex ${viewMode === 'grid' ? 'flex-col' : 'flex-row'} space-${viewMode === 'grid' ? 'y' : 'x'}-4`}>
        {/* Issue Image */}
        {issue.image && (
          <ImageWithFallback
            src={issue.image}
            alt={issue.title}
            className={`
              rounded-lg object-cover flex-shrink-0
              ${viewMode === 'grid' ? 'w-full h-40' : 'w-20 h-20'}
            `}
          />
        )}
        
        {/* Issue Content */}
        <div className="flex-1 space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-medium line-clamp-2 mb-1">{issue.title}</h3>
              <p className="text-sm text-gray-600 line-clamp-2">{issue.description}</p>
            </div>
            <Badge className={`${statusColors[issue.status]} border ml-4`}>
              {issue.status.replace('-', ' ')}
            </Badge>
          </div>

          {/* Meta Info */}
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span className="flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span className="truncate">{issue.location.address.split(',')[0]}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{getDaysAgo(issue.createdAt)}d ago</span>
            </span>
            <span className="hidden md:inline">{issue.department}</span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  handleVote(issue.id, !issue.hasVoted);
                }}
                className={`p-1 h-8 ${issue.hasVoted ? 'text-blue-600' : 'text-gray-400'}`}
              >
                <ThumbsUp className="w-4 h-4 mr-1" />
                {issue.votes}
              </Button>
              
              <span className="flex items-center space-x-1 text-sm text-gray-500">
                <MessageCircle className="w-3 h-3" />
                <span>{issue.comments?.length || 0}</span>
              </span>
            </div>

            {issue.deadline && issue.status !== 'resolved' && (
              <div className="flex items-center space-x-1 text-xs text-gray-500">
                <Calendar className="w-3 h-3" />
                <span>Due {issue.deadline}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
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
                <List className="w-5 h-5 text-blue-600" />
                <h1 className="font-semibold">Community Issues</h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              >
                {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid3X3 className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search issues by title, description, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex space-x-2">
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Recent</SelectItem>
                  <SelectItem value="votes">Most Voted</SelectItem>
                  <SelectItem value="progress">Progress</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 pb-24">
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All Issues ({issues.length})</TabsTrigger>
            <TabsTrigger value="trending">
              <TrendingUp className="w-4 h-4 mr-1" />
              Trending
            </TabsTrigger>
            <TabsTrigger value="recent">Recent</TabsTrigger>
            <TabsTrigger value="resolved">Resolved</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            {/* Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">{filteredIssues.length}</div>
                  <div className="text-sm text-gray-600">Issues Found</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {filteredIssues.filter(i => ['submitted', 'verified', 'assigned', 'in-progress'].includes(i.status)).length}
                  </div>
                  <div className="text-sm text-gray-600">Active</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {filteredIssues.filter(i => i.status === 'resolved').length}
                  </div>
                  <div className="text-sm text-gray-600">Resolved</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {filteredIssues.reduce((sum, issue) => sum + issue.votes, 0)}
                  </div>
                  <div className="text-sm text-gray-600">Total Votes</div>
                </CardContent>
              </Card>
            </div>

            {/* Issues List/Grid */}
            {filteredIssues.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <div className="bg-gray-100 rounded-full p-6 mb-4">
                    <Search className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="font-semibold mb-2">No issues found</h3>
                  <p className="text-gray-600 text-center mb-6">
                    Try adjusting your search criteria or filters to find more issues.
                  </p>
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedDepartment('All Departments');
                      setSelectedStatus('all');
                    }}
                  >
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className={`
                ${viewMode === 'grid' 
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' 
                  : 'space-y-4'
                }
              `}>
                {filteredIssues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Load More */}
        {filteredIssues.length > 0 && (
          <div className="text-center mt-8">
            <Button variant="outline">
              Load More Issues
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};