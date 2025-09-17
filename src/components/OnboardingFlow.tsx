import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { ChevronLeft, ChevronRight, Camera, Shield, Users, BarChart3 } from 'lucide-react';

const onboardingSlides = [
  {
    icon: Camera,
    title: 'Report with Evidence',
    description: 'Capture photos of civic issues and our AI will verify authenticity and suggest the right department.',
    color: 'from-blue-500 to-blue-600'
  },
  {
    icon: Shield,
    title: 'AI-Powered Verification',
    description: 'Advanced verification ensures only legitimate issues reach authorities, reducing false reports.',
    color: 'from-green-500 to-green-600'
  },
  {
    icon: Users,
    title: 'Community Voting',
    description: 'Vote on issues that matter most to your community and see real-time priority rankings.',
    color: 'from-purple-500 to-purple-600'
  },
  {
    icon: BarChart3,
    title: 'Track Progress',
    description: 'Monitor issue resolution progress with deadlines, updates, and completion notifications.',
    color: 'from-orange-500 to-orange-600'
  }
];

export const OnboardingFlow = () => {
  const { dispatch } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    if (currentSlide < onboardingSlides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      completeOnboarding();
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const completeOnboarding = () => {
    dispatch({ type: 'COMPLETE_ONBOARDING' });
    dispatch({ type: 'SET_SCREEN', payload: 'auth' });
  };

  const skipOnboarding = () => {
    dispatch({ type: 'COMPLETE_ONBOARDING' });
    dispatch({ type: 'SET_SCREEN', payload: 'home' });
  };

  const slide = onboardingSlides[currentSlide];
  const IconComponent = slide.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center p-6">
        <Button 
          variant="ghost" 
          size="sm"
          onClick={prevSlide}
          className={currentSlide === 0 ? 'invisible' : ''}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
        
        <div className="flex space-x-2">
          {onboardingSlides.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentSlide ? 'bg-blue-600 w-6' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>

        <Button 
          variant="ghost" 
          size="sm"
          onClick={skipOnboarding}
        >
          Skip
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="text-center max-w-md"
          >
            {/* Icon */}
            <div className={`bg-gradient-to-br ${slide.color} rounded-full p-8 mb-8 inline-block`}>
              <IconComponent className="w-12 h-12 text-white" />
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold mb-4 text-gray-900">
              {slide.title}
            </h2>

            {/* Description */}
            <p className="text-lg text-gray-600 leading-relaxed">
              {slide.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="p-6">
        <Button 
          onClick={nextSlide}
          size="lg"
          className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-6"
        >
          {currentSlide === onboardingSlides.length - 1 ? (
            'Get Started'
          ) : (
            <>
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>

        {/* Additional CTA for last slide */}
        {currentSlide === onboardingSlides.length - 1 && (
          <Button 
            onClick={skipOnboarding}
            variant="outline"
            size="lg"
            className="w-full mt-4 text-lg py-6"
          >
            Continue as Guest
          </Button>
        )}
      </div>
    </div>
  );
};