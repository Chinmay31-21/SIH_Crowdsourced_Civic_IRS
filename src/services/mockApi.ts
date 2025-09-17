import { Issue, User, Comment } from '../context/AppContext';

// Mock data for development
export const mockIssues: Issue[] = [
  {
    id: '1',
    title: 'Pothole on Main Street',
    description: 'Large pothole causing vehicle damage near the intersection of Main St and Oak Ave. Multiple cars have reported tire damage.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500',
    location: {
      address: '123 Main Street, Downtown District',
      coordinates: { lat: 40.7128, lng: -74.0060 }
    },
    department: 'Public Works',
    status: 'in-progress',
    progress: 65,
    votes: 47,
    hasVoted: false,
    deadline: '2024-01-15',
    createdAt: '2024-01-01',
    userId: 'user1',
    comments: [
      { id: '1', text: 'This is getting worse every day!', author: 'John D.', timestamp: '2024-01-02' },
      { id: '2', text: 'When will this be fixed?', author: 'Sarah M.', timestamp: '2024-01-03' }
    ]
  },
  {
    id: '2',
    title: 'Broken Streetlight',
    description: 'Streetlight out on Pine Avenue, creating safety concerns for pedestrians during evening hours.',
    image: 'https://images.unsplash.com/photo-1574484284002-952d92456975?w=500',
    location: {
      address: '456 Pine Avenue, Residential Area',
      coordinates: { lat: 40.7589, lng: -73.9851 }
    },
    department: 'Electrical Services',
    status: 'verified',
    progress: 25,
    votes: 23,
    hasVoted: true,
    deadline: '2024-01-20',
    createdAt: '2024-01-05',
    userId: 'user2',
    comments: []
  },
  {
    id: '3',
    title: 'Illegal Dumping Site',
    description: 'Large pile of construction debris dumped illegally behind the shopping center. Environmental hazard.',
    image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=500',
    location: {
      address: '789 Commerce Blvd, Industrial District',
      coordinates: { lat: 40.6892, lng: -74.0445 }
    },
    department: 'Environmental Services',
    status: 'assigned',
    progress: 10,
    votes: 89,
    hasVoted: false,
    deadline: '2024-01-25',
    createdAt: '2024-01-03',
    userId: 'user3',
    comments: []
  },
  {
    id: '4',
    title: 'Park Equipment Damage',
    description: 'Playground equipment damaged and unsafe for children. Swing set broken and slide has sharp edges.',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500',
    location: {
      address: 'Central Park, Recreation Area',
      coordinates: { lat: 40.7829, lng: -73.9654 }
    },
    department: 'Parks & Recreation',
    status: 'resolved',
    progress: 100,
    votes: 156,
    hasVoted: true,
    deadline: '2024-01-10',
    createdAt: '2023-12-28',
    userId: 'user4',
    comments: []
  }
];

export const mockUser: User = {
  id: 'user1',
  phone: '+1234567890',
  name: 'John Citizen',
  badges: ['First Reporter', 'Community Hero'],
  totalReports: 12,
  isGuest: false
};

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const apiService = {
  // Authentication
  async sendOTP(phone: string): Promise<{ success: boolean; message: string }> {
    await delay(1000);
    return { success: true, message: 'OTP sent successfully' };
  },

  async verifyOTP(phone: string, otp: string): Promise<{ user: User; token: string }> {
    await delay(1500);
    if (otp === '1234') {
      // Simulate existing user for certain phone numbers
      if (phone.includes('555') || phone.includes('123')) {
        return { user: mockUser, token: 'mock-jwt-token' };
      } else {
        // New user - return user without name to trigger profile setup
        const newUser: User = {
          id: `user_${Date.now()}`,
          phone,
          name: '', // Empty name indicates new user
          badges: [],
          totalReports: 0,
          isGuest: false
        };
        return { user: newUser, token: 'mock-jwt-token' };
      }
    }
    throw new Error('Invalid OTP');
  },

  // Issues
  async getIssues(): Promise<Issue[]> {
    await delay(1000);
    return mockIssues;
  },

  async createIssue(issueData: Partial<Issue>, currentUserId?: string): Promise<Issue> {
    await delay(2000);
    
    // Ensure we have a valid userId
    if (!currentUserId) {
      throw new Error('User ID is required to create an issue');
    }
    
    const newIssue: Issue = {
      id: Date.now().toString(),
      title: issueData.title || '',
      description: issueData.description || '',
      image: issueData.image,
      location: issueData.location!,
      department: issueData.department || 'General',
      status: 'submitted',
      progress: 0,
      votes: 0,
      hasVoted: false,
      createdAt: new Date().toISOString().split('T')[0],
      userId: currentUserId,
      comments: []
    };
    
    // Add the new issue to the mock issues array for persistence
    mockIssues.unshift(newIssue);
    
    return newIssue;
  },

  async voteOnIssue(issueId: string, vote: 'up' | 'down'): Promise<{ success: boolean }> {
    await delay(500);
    return { success: true };
  },

  async addComment(issueId: string, comment: string, currentUserName?: string): Promise<Comment> {
    await delay(500);
    
    const newComment: Comment = {
      id: Date.now().toString(),
      text: comment,
      author: currentUserName || mockUser.name || 'Anonymous',
      timestamp: new Date().toISOString().split('T')[0]
    };
    
    // Add the comment to the issue in the mock data
    const issueIndex = mockIssues.findIndex(issue => issue.id === issueId);
    if (issueIndex !== -1) {
      if (!mockIssues[issueIndex].comments) {
        mockIssues[issueIndex].comments = [];
      }
      mockIssues[issueIndex].comments!.push(newComment);
    }
    
    return newComment;
  },

  // AI Services
  async verifyImage(imageFile: File): Promise<{ 
    authentic: boolean; 
    relevant: boolean; 
    suggestedDepartment?: string;
    confidence: number;
  }> {
    await delay(3000); // Simulate AI processing
    return {
      authentic: true,
      relevant: true,
      suggestedDepartment: 'Public Works',
      confidence: 0.92
    };
  },

  // Location Services
  async getCurrentLocation(): Promise<{ lat: number; lng: number; address: string }> {
    await delay(1000);
    return {
      lat: 40.7128,
      lng: -74.0060,
      address: '123 Main Street, Downtown District'
    };
  },

  async reverseGeocode(lat: number, lng: number): Promise<string> {
    await delay(500);
    return `${Math.floor(Math.random() * 999)} Street Name, City District`;
  }
};

export default apiService;