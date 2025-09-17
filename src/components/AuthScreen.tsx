import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Loader2, Phone, ArrowLeft } from 'lucide-react';
import apiService from '../services/mockApi';

type AuthStep = 'phone' | 'otp' | 'profile';

export const AuthScreen = () => {
  const { dispatch } = useApp();
  const [step, setStep] = useState<AuthStep>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOTP = async () => {
    if (!phone) {
      setError('Please enter a valid phone number');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      await apiService.sendOTP(phone);
      setStep('otp');
    } catch (err) {
      setError('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 4) {
      setError('Please enter a valid 4-digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { user } = await apiService.verifyOTP(phone, otp);
      
      // Check if this is an existing user (has name) or new user
      if (user.name && user.name !== 'Guest User') {
        // Existing user - sign in directly
        dispatch({ type: 'SET_USER', payload: user });
        
        // Load issues after setting user
        try {
          const issues = await apiService.getIssues();
          dispatch({ type: 'SET_ISSUES', payload: issues });
        } catch (error) {
          console.error('Failed to load issues:', error);
        }
        
        dispatch({ type: 'SET_SCREEN', payload: 'home' });
        dispatch({ 
          type: 'ADD_NOTIFICATION', 
          payload: {
            id: Date.now().toString(),
            title: 'Welcome back!',
            message: `Hi ${user.name}, you're successfully signed in.`,
            type: 'success',
            timestamp: new Date().toISOString(),
            read: false
          }
        });
      } else {
        // New user - complete profile setup
        setStep('profile');
      }
    } catch (err) {
      setError('Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async () => {
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    const user = {
      id: `user_${Date.now()}`,
      phone,
      name: name.trim(),
      badges: ['Welcome Aboard'], // Give new users a welcome badge
      totalReports: 0,
      isGuest: false
    };

    dispatch({ type: 'SET_USER', payload: user });
    
    // Load issues after setting user
    try {
      const issues = await apiService.getIssues();
      dispatch({ type: 'SET_ISSUES', payload: issues });
    } catch (error) {
      console.error('Failed to load issues:', error);
    }
    
    dispatch({ 
      type: 'ADD_NOTIFICATION', 
      payload: {
        id: Date.now().toString(),
        title: 'Welcome to CivicReport!',
        message: `Welcome ${name.trim()}! Your account has been created successfully.`,
        type: 'success',
        timestamp: new Date().toISOString(),
        read: false
      }
    });
    dispatch({ type: 'SET_SCREEN', payload: 'home' });
  };

  const goBack = () => {
    if (step === 'otp') {
      setStep('phone');
    } else if (step === 'profile') {
      setStep('otp');
    } else {
      dispatch({ type: 'SET_SCREEN', payload: 'onboarding' });
    }
    setError('');
  };

  const continueAsGuest = async () => {
    const guestUser = {
      id: 'guest',
      phone: '',
      name: 'Guest User',
      badges: [],
      totalReports: 0,
      isGuest: true
    };

    dispatch({ type: 'SET_USER', payload: guestUser });
    
    // Load issues for guest users too
    try {
      const issues = await apiService.getIssues();
      dispatch({ type: 'SET_ISSUES', payload: issues });
    } catch (error) {
      console.error('Failed to load issues:', error);
    }
    
    dispatch({ type: 'SET_SCREEN', payload: 'home' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex flex-col">
      {/* Header */}
      <div className="flex items-center p-6">
        <Button variant="ghost" size="sm" onClick={goBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 max-w-md mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="bg-blue-600 rounded-full p-4 inline-block mb-4">
              <Phone className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {step === 'phone' && 'Enter Your Phone Number'}
              {step === 'otp' && 'Verify OTP'}
              {step === 'profile' && 'Complete Your Profile'}
            </h1>
            <p className="text-gray-600">
              {step === 'phone' && 'We\'ll send you a verification code'}
              {step === 'otp' && `Code sent to ${phone}`}
              {step === 'profile' && 'Help us personalize your experience'}
            </p>
          </div>

          {/* Phone Input */}
          {step === 'phone' && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-2"
                />
              </div>

              <Button 
                onClick={handleSendOTP}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  'Send Verification Code'
                )}
              </Button>
            </div>
          )}

          {/* OTP Input */}
          {step === 'otp' && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="otp">Verification Code</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter 4-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="mt-2 text-center text-xl tracking-widest"
                  maxLength={4}
                />
                <p className="text-sm text-gray-500 mt-2">
                  Demo: Use code <span className="font-mono font-bold">1234</span>
                </p>
              </div>

              <Button 
                onClick={handleVerifyOTP}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Verify Code'
                )}
              </Button>

              <Button 
                variant="ghost"
                onClick={() => setStep('phone')}
                className="w-full"
              >
                Change Phone Number
              </Button>
            </div>
          )}

          {/* Profile Completion */}
          {step === 'profile' && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2"
                />
              </div>

              <Button 
                onClick={handleCompleteProfile}
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                Complete Setup
              </Button>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Guest Option */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <Button 
              variant="outline"
              onClick={continueAsGuest}
              className="w-full"
              size="lg"
            >
              Continue as Guest
            </Button>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Limited features available in guest mode
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};