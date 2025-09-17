import React, { createContext, useContext, useReducer, ReactNode } from 'react';

export interface Issue {
  id: string;
  title: string;
  description: string;
  image?: string;
  location: {
    address: string;
    coordinates: { lat: number; lng: number };
  };
  department: string;
  status: 'submitted' | 'verified' | 'assigned' | 'in-progress' | 'resolved';
  progress: number;
  votes: number;
  hasVoted?: boolean;
  deadline?: string;
  createdAt: string;
  userId?: string;
  comments?: Comment[];
}

export interface Comment {
  id: string;
  text: string;
  author: string;
  timestamp: string;
}

export interface User {
  id: string;
  phone: string;
  name?: string;
  badges: string[];
  totalReports: number;
  isGuest: boolean;
}

interface AppState {
  user: User | null;
  issues: Issue[];
  nearbyIssues: Issue[];
  myIssues: Issue[];
  isLoading: boolean;
  currentScreen: string;
  theme: 'light' | 'dark';
  hasSeenOnboarding: boolean;
  notifications: Notification[];
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning';
  timestamp: string;
  read: boolean;
}

type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_ISSUES'; payload: Issue[] }
  | { type: 'ADD_ISSUE'; payload: Issue }
  | { type: 'UPDATE_ISSUE'; payload: { id: string; updates: Partial<Issue> } }
  | { type: 'VOTE_ISSUE'; payload: { id: string; increment: boolean } }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_SCREEN'; payload: string }
  | { type: 'TOGGLE_THEME' }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'REFRESH_ISSUES' }
  | { type: 'LOGOUT' };



const initialState: AppState = {
  user: null,
  issues: [],
  nearbyIssues: [],
  myIssues: [],
  isLoading: false,
  currentScreen: 'splash',
  theme: 'light',
  hasSeenOnboarding: false,
  notifications: []
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return { 
        ...state, 
        user: action.payload,
        myIssues: action.payload ? state.issues.filter(issue => issue.userId === action.payload.id) : []
      };
    case 'SET_ISSUES':
      return { 
        ...state, 
        issues: action.payload,
        nearbyIssues: action.payload.slice(0, 5),
        myIssues: action.payload.filter(issue => issue.userId === state.user?.id)
      };
    case 'ADD_ISSUE':
      return {
        ...state,
        issues: [action.payload, ...state.issues],
        myIssues: state.user?.id === action.payload.userId 
          ? [action.payload, ...state.myIssues] 
          : state.myIssues
      };
    case 'UPDATE_ISSUE':
      const updatedIssues = state.issues.map(issue =>
        issue.id === action.payload.id ? { ...issue, ...action.payload.updates } : issue
      );
      return {
        ...state,
        issues: updatedIssues,
        nearbyIssues: updatedIssues.slice(0, 5),
        myIssues: updatedIssues.filter(issue => issue.userId === state.user?.id)
      };
    case 'VOTE_ISSUE':
      const votedIssues = state.issues.map(issue =>
        issue.id === action.payload.id
          ? {
              ...issue,
              votes: issue.votes + (action.payload.increment ? 1 : -1),
              hasVoted: action.payload.increment
            }
          : issue
      );
      return {
        ...state,
        issues: votedIssues,
        nearbyIssues: votedIssues.slice(0, 5),
        myIssues: votedIssues.filter(issue => issue.userId === state.user?.id)
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_SCREEN':
      return { ...state, currentScreen: action.payload };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };
    case 'COMPLETE_ONBOARDING':
      return { ...state, hasSeenOnboarding: true };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications]
      };
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(notif =>
          notif.id === action.payload ? { ...notif, read: true } : notif
        )
      };
    case 'REFRESH_ISSUES':
      return {
        ...state,
        myIssues: state.issues.filter(issue => issue.userId === state.user?.id),
        nearbyIssues: state.issues.slice(0, 5)
      };
    case 'LOGOUT':
      return {
        ...initialState,
        theme: state.theme, // Preserve theme preference
        hasSeenOnboarding: state.hasSeenOnboarding, // Preserve onboarding state
        currentScreen: 'onboarding'
      };
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};