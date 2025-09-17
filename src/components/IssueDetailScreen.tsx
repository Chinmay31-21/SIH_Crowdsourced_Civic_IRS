import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Progress } from './ui/progress';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  ArrowLeft, 
  ThumbsUp, 
  ThumbsDown, 
  MapPin, 
  Clock, 
  MessageCircle,
  Share,
  Calendar,
  Building
} from 'lucide-react';
import type { Issue } from '../context/AppContext';
import apiService from '../services/mockApi';

interface IssueDetailProps {
  issueId: string;
}

const statusColors = {
  submitted: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  verified: 'bg-blue-100 text-blue-800 border-blue-200',
  assigned: 'bg-purple-100 text-purple-800 border-purple-200',
  'in-progress': 'bg-orange-100 text-orange-800 border-orange-200',
  resolved: 'bg-green-100 text-green-800 border-green-200'
};

const statusSteps = [
  { key: 'submitted', label: 'Submitted', icon: '📝' },
  { key: 'verified', label: 'Verified', icon: '✅' },
  { key: 'assigned', label: 'Assigned', icon: '👥' },
  { key: 'in-progress', label: 'In Progress', icon: '🔧' },
  { key: 'resolved', label: 'Resolved', icon: '🎉' }
];

export const IssueDetailScreen: React.FC<IssueDetailProps> = ({ issueId }) => {
  const { state, dispatch } = useApp();
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  const issue = state.issues.find(i => i.id === issueId);
  
  if (!issue) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Issue Not Found</h2>
          <p className="text-gray-600 mb-4">The requested issue could not be found.</p>
          <Button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'home' })}>
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  const handleVote = async (voteType: 'up' | 'down') => {
    try {
      await apiService.voteOnIssue(issue.id, voteType);
      const increment = voteType === 'up' && !issue.hasVoted;
      dispatch({ type: 'VOTE_ISSUE', payload: { id: issue.id, increment } });
    } catch (error) {
      console.error('Failed to vote:', error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    
    setLoading(true);
    try {
      const comment = await apiService.addComment(issue.id, newComment, state.user?.name);
      const updatedIssue: Issue = {
        ...issue,
        comments: [...(issue.comments || []), comment]
      };
      dispatch({ 
        type: 'UPDATE_ISSUE', 
        payload: { 
          id: issue.id, 
          updates: { comments: updatedIssue.comments }
        }
      });
      setNewComment('');
    } catch (error) {
      console.error('Failed to add comment:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentStepIndex = () => {
    return statusSteps.findIndex(step => step.key === issue.status);
  };

  const getDaysRemaining = () => {
    if (!issue.deadline) return null;
    const deadline = new Date(issue.deadline);
    const today = new Date();
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = getDaysRemaining();

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'home' })}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Share className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Issue Header */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-xl mb-2">{issue.title}</CardTitle>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{issue.location.address}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>Reported {issue.createdAt}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Building className="w-4 h-4" />
                    <span>{issue.department}</span>
                  </span>
                </div>
              </div>
              <Badge className={`${statusColors[issue.status]} border`}>
                {issue.status.replace('-', ' ')}
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Issue Image */}
            {issue.image && (
              <div className="rounded-lg overflow-hidden">
                <ImageWithFallback 
                  src={issue.image} 
                  alt={issue.title}
                  className="w-full h-64 object-cover"
                />
              </div>
            )}

            {/* Description */}
            <div>
              <h4 className="font-medium mb-2">Description</h4>
              <p className="text-gray-700 leading-relaxed">{issue.description}</p>
            </div>

            {/* Voting */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center space-x-4">
                <Button 
                  variant={issue.hasVoted ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleVote('up')}
                  className={issue.hasVoted ? 'bg-blue-600 text-white' : ''}
                >
                  <ThumbsUp className="w-4 h-4 mr-1" />
                  {issue.votes}
                </Button>
                
                <span className="text-sm text-gray-500">
                  {issue.votes} {issue.votes === 1 ? 'vote' : 'votes'}
                </span>
              </div>

              {daysRemaining !== null && (
                <div className="text-right">
                  <div className="flex items-center space-x-1 text-sm">
                    <Calendar className="w-4 h-4" />
                    <span className={daysRemaining < 5 ? 'text-red-600' : 'text-gray-600'}>
                      {daysRemaining > 0 ? `${daysRemaining} days remaining` : 'Deadline passed'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Progress Tracker */}
        <Card>
          <CardHeader>
            <CardTitle>Progress Tracker</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span>Overall Progress</span>
                <span className="font-medium">{issue.progress}%</span>
              </div>
              <Progress value={issue.progress} className="h-3" />
            </div>

            {/* Status Timeline */}
            <div className="mt-6">
              <div className="relative flex items-center justify-between">
                {statusSteps.map((step, index) => {
                  const isCompleted = index <= getCurrentStepIndex();
                  const isCurrent = index === getCurrentStepIndex();
                  
                  return (
                    <div key={`status-step-${step.key}-${index}`} className="flex flex-col items-center relative z-10">
                      <div className={`
                        w-10 h-10 rounded-full flex items-center justify-center text-sm border-2 transition-colors
                        ${isCompleted 
                          ? 'bg-blue-600 border-blue-600 text-white' 
                          : 'bg-gray-100 border-gray-300 text-gray-400'
                        }
                        ${isCurrent ? 'ring-4 ring-blue-200' : ''}
                      `}>
                        {step.icon}
                      </div>
                      <span className={`
                        text-xs mt-2 text-center max-w-[80px]
                        ${isCompleted ? 'text-blue-600 font-medium' : 'text-gray-500'}
                      `}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
                
                {/* Connection lines */}
                <div className="absolute top-5 left-0 right-0 flex justify-between -z-10">
                  {statusSteps.slice(0, -1).map((_, index) => {
                    const isCompleted = index < getCurrentStepIndex();
                    return (
                      <div 
                        key={`connector-${index}`}
                        className={`flex-1 h-0.5 mx-5 ${isCompleted ? 'bg-blue-600' : 'bg-gray-300'}`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Comments Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageCircle className="w-5 h-5" />
              <span>Community Discussion</span>
              <span className="text-sm font-normal text-gray-500">
                ({issue.comments?.length || 0} comments)
              </span>
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Add Comment */}
            {!state.user?.isGuest && (
              <div className="space-y-3">
                <Textarea
                  placeholder="Share your thoughts or additional information about this issue..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="min-h-[80px]"
                />
                <Button 
                  onClick={handleAddComment}
                  disabled={loading || !newComment.trim()}
                  size="sm"
                >
                  Add Comment
                </Button>
              </div>
            )}

            {/* Comments List */}
            {issue.comments && issue.comments.length > 0 ? (
              <div className="space-y-4 pt-4 border-t">
                {issue.comments.map((comment) => (
                  <motion.div
                    key={comment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-50 rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="font-medium">{comment.author}</span>
                      <span className="text-sm text-gray-500">{comment.timestamp}</span>
                    </div>
                    <p className="text-gray-700">{comment.text}</p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No comments yet. Be the first to share your thoughts!</p>
              </div>
            )}

            {state.user?.isGuest && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <p className="text-blue-800 mb-2">Want to join the discussion?</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'auth' })}
                >
                  Sign In to Comment
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};