import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { 
  ArrowLeft, 
  Send, 
  Bot, 
  User, 
  Camera, 
  Search, 
  HelpCircle,
  FileText,
  MessageCircle
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

const quickActions = [
  { icon: Camera, text: 'How to report an issue?', action: 'report_help' },
  { icon: Search, text: 'Track my reports', action: 'track_help' },
  { icon: HelpCircle, text: 'How voting works?', action: 'voting_help' },
  { icon: FileText, text: 'Issue not resolved?', action: 'resolution_help' }
];

const botResponses = {
  report_help: {
    content: "I'll guide you through reporting an issue:\n\n1. 📸 **Take a Photo**: Capture clear evidence of the issue\n2. 🤖 **AI Verification**: Our AI checks authenticity\n3. 📝 **Add Details**: Provide title and description\n4. 📍 **Location**: GPS automatically adds location\n5. ✅ **Submit**: Your report goes to the right department\n\nWould you like me to start the reporting process for you?",
    suggestions: ["Start reporting now", "What makes a good photo?", "Which department handles what?"]
  },
  track_help: {
    content: "You can track your reports in several ways:\n\n• **My Reports**: View all your submissions with status updates\n• **Issue ID**: Search using the ID from your submission\n• **Notifications**: Get updates when status changes\n• **Progress Bar**: See completion percentage\n\nStatus meanings:\n📝 Submitted → ✅ Verified → 👥 Assigned → 🔧 In Progress → 🎉 Resolved",
    suggestions: ["View my reports", "What do status mean?", "How long does resolution take?"]
  },
  voting_help: {
    content: "Community voting helps prioritize issues:\n\n• **Upvote** issues that affect you or your area\n• **Higher votes** = higher priority for departments\n• **See trending issues** on the home screen\n• **Vote once per issue** to keep it fair\n\nYour vote helps ensure the most important community issues get attention first!",
    suggestions: ["View trending issues", "How are priorities set?", "Can I change my vote?"]
  },
  resolution_help: {
    content: "If your issue isn't resolved on time:\n\n1. **Check Status**: Look for updates in 'My Reports'\n2. **Add Comments**: Provide additional information\n3. **Deadline Tracker**: See remaining time\n4. **Escalation**: Issues past deadline are automatically flagged\n5. **Contact Department**: Direct contact info provided for urgent matters\n\nRemember: Complex issues may need deadline extensions.",
    suggestions: ["Contact department", "Add more information", "Check resolution timeline"]
  },
  default: {
    content: "I'm here to help you with the CivicReport app! I can assist you with:\n\n• Reporting new issues\n• Tracking your reports\n• Understanding the voting system\n• Explaining issue resolution process\n• General app navigation\n\nWhat would you like to know?",
    suggestions: ["Report an issue", "Track reports", "Voting system", "App features"]
  }
};

export const ChatbotScreen = () => {
  const { dispatch } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: "👋 Hi! I'm your CivicReport assistant. I'm here to help you navigate the app and answer any questions about reporting issues, tracking progress, or using our features.\n\nHow can I help you today?",
      timestamp: new Date(),
      suggestions: ["Report an issue", "Track my reports", "How does voting work?", "App tutorial"]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (message: string) => {
    if (!message.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot response delay
    setTimeout(() => {
      const botResponse = generateBotResponse(message);
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const generateBotResponse = (userMessage: string): Message => {
    const lowerMessage = userMessage.toLowerCase();
    
    let responseKey = 'default';
    if (lowerMessage.includes('report') || lowerMessage.includes('submit')) {
      responseKey = 'report_help';
    } else if (lowerMessage.includes('track') || lowerMessage.includes('status')) {
      responseKey = 'track_help';
    } else if (lowerMessage.includes('vote') || lowerMessage.includes('voting')) {
      responseKey = 'voting_help';
    } else if (lowerMessage.includes('resolved') || lowerMessage.includes('deadline')) {
      responseKey = 'resolution_help';
    }

    const response = botResponses[responseKey as keyof typeof botResponses];

    return {
      id: Date.now().toString(),
      type: 'bot',
      content: response.content,
      timestamp: new Date(),
      suggestions: response.suggestions
    };
  };

  const handleQuickAction = (action: string) => {
    const response = botResponses[action as keyof typeof botResponses];
    if (response) {
      const userMessage: Message = {
        id: Date.now().toString(),
        type: 'user',
        content: quickActions.find(qa => qa.action === action)?.text || 'Quick action',
        timestamp: new Date()
      };

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: response.content,
        timestamp: new Date(),
        suggestions: response.suggestions
      };

      setMessages(prev => [...prev, userMessage, botMessage]);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-white border-b px-4 py-4">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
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
              <div className="bg-blue-100 p-2 rounded-full">
                <Bot className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h1 className="font-semibold">CivicBot Assistant</h1>
                <p className="text-sm text-gray-500">Always here to help</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-50 p-4 border-b">
        <div className="max-w-4xl mx-auto">
          <p className="text-sm text-gray-600 mb-3">Quick help topics:</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {quickActions.map((action) => (
              <Button
                key={action.action}
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction(action.action)}
                className="flex items-center space-x-2 h-auto py-2 px-3 text-left justify-start"
              >
                <action.icon className="w-4 h-4" />
                <span className="text-xs">{action.text}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`
                  max-w-xs md:max-w-md lg:max-w-lg flex items-start space-x-2
                  ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}
                `}>
                  {/* Avatar */}
                  <div className={`
                    flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                    ${message.type === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                    }
                  `}>
                    {message.type === 'user' ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>

                  {/* Message Content */}
                  <div className={`
                    px-4 py-3 rounded-2xl max-w-full
                    ${message.type === 'user'
                      ? 'bg-blue-600 text-white rounded-br-md'
                      : 'bg-white border rounded-bl-md'
                    }
                  `}>
                    <div className="whitespace-pre-line text-sm leading-relaxed">
                      {message.content}
                    </div>
                    
                    {/* Suggestions */}
                    {message.suggestions && message.suggestions.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {message.suggestions.map((suggestion, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="w-full text-left justify-start h-auto py-2 px-3 bg-gray-50 hover:bg-gray-100 border-gray-200"
                          >
                            {suggestion}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="flex items-start space-x-2">
                <div className="bg-gray-200 w-8 h-8 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-gray-600" />
                </div>
                <div className="bg-white border px-4 py-3 rounded-2xl rounded-bl-md">
                  <div className="flex space-x-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.5, 1, 0.5]
                        }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          delay: i * 0.2
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-2">
            <div className="flex-1 relative">
              <Input
                placeholder="Type your message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSendMessage(inputValue);
                  }
                }}
                className="pr-12"
              />
              <Button
                onClick={() => handleSendMessage(inputValue)}
                disabled={!inputValue.trim() || isTyping}
                size="sm"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <p className="text-xs text-gray-500 mt-2 text-center">
            CivicBot can help with app navigation and general questions
          </p>
        </div>
      </div>
    </div>
  );
};