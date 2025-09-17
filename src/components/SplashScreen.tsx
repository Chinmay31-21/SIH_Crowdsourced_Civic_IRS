import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';

export const SplashScreen = () => {
  const { dispatch } = useApp();
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleGetStarted = () => {
    dispatch({ type: 'SET_SCREEN', payload: 'onboarding' });
  };

  const handleSkipToApp = () => {
    dispatch({ type: 'COMPLETE_ONBOARDING' });
    dispatch({ type: 'SET_SCREEN', payload: 'home' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex flex-col items-center justify-center text-white p-6">
      {/* Animated Logo */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="text-center mb-8"
      >
        <div className="bg-white/20 backdrop-blur-sm rounded-full p-8 mb-6 inline-block">
          <svg 
            className="w-16 h-16 text-white" 
            fill="currentColor" 
            viewBox="0 0 24 24"
          >
            <path d="M12 2L2 7v10c0 5.55 3.84 9.739 9 11 5.16-1.261 9-5.45 9-11V7l-10-5z"/>
            <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" fill="none"/>
          </svg>
        </div>
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-3xl font-bold mb-2"
        >
          CivicReport
        </motion.h1>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="text-lg opacity-90"
        >
          Your Voice, Your Community
        </motion.p>
      </motion.div>

      {/* Content */}
      {showContent && (
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-md"
        >
          <p className="text-lg mb-8 opacity-90 leading-relaxed">
            Report civic issues, track progress, and make your community better with AI-powered verification and real-time updates.
          </p>

          <div className="space-y-4">
            <Button 
              onClick={handleGetStarted}
              size="lg"
              className="w-full bg-white text-blue-700 hover:bg-gray-100 text-lg py-6"
            >
              Get Started
            </Button>
            
            <Button 
              onClick={handleSkipToApp}
              variant="ghost"
              size="lg"
              className="w-full text-white border border-white/30 hover:bg-white/10 text-lg py-6"
            >
              Continue as Guest
            </Button>
          </div>

          <p className="text-sm opacity-70 mt-6">
            Inclusive • Accessible • Smart • Reliable
          </p>
        </motion.div>
      )}

      {/* Loading Animation */}
      {!showContent && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-12"
        >
          <div className="flex space-x-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-3 h-3 bg-white rounded-full"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 1, 0.5]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.2
                }}
              />
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};