import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { 
  ArrowLeft, 
  Camera, 
  MapPin, 
  Upload, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Eye,
  Clock,
  User
} from 'lucide-react';
import apiService from '../services/mockApi';

type ReportStep = 'permission' | 'capture' | 'verify' | 'details' | 'preview' | 'success' | 'login-required';

const departments = [
  'Public Works',
  'Electrical Services', 
  'Environmental Services',
  'Parks & Recreation',
  'Traffic & Transportation',
  'Water & Sanitation',
  'General Maintenance'
];

export const ReportIssueFlow = () => {
  const { state, dispatch } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<ReportStep>('permission');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    location: {
      address: '',
      coordinates: { lat: 0, lng: 0 }
    }
  });
  
  // AI verification results
  const [verificationResult, setVerificationResult] = useState<{
    authentic: boolean;
    relevant: boolean;
    suggestedDepartment?: string;
    confidence: number;
  } | null>(null);

  const goBack = () => {
    const stepOrder: ReportStep[] = ['permission', 'capture', 'verify', 'details', 'preview', 'success'];
    const currentIndex = stepOrder.indexOf(step);
    
    // Handle special steps
    if (step === 'login-required') {
      setStep('preview');
      return;
    }
    
    if (currentIndex > 0) {
      setStep(stepOrder[currentIndex - 1]);
    } else {
      dispatch({ type: 'SET_SCREEN', payload: 'home' });
    }
    setError('');
  };

  const handleLocationPermission = async () => {
    setLoading(true);
    try {
      const location = await apiService.getCurrentLocation();
      setFormData(prev => ({ ...prev, location }));
      setStep('capture');
    } catch (err) {
      setError('Location access is required to report issues');
    } finally {
      setLoading(false);
    }
  };

  const handleImageCapture = () => {
    fileInputRef.current?.click();
  };

  const handleImageSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError('Image size must be less than 10MB');
      return;
    }

    setSelectedImage(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
      setStep('verify');
      startAIVerification(file);
    };
    reader.readAsDataURL(file);
  };

  const startAIVerification = async (file: File) => {
    setLoading(true);
    setError('');
    
    try {
      const result = await apiService.verifyImage(file);
      setVerificationResult(result);
      
      if (result.suggestedDepartment) {
        setFormData(prev => ({ 
          ...prev, 
          department: result.suggestedDepartment || ''
        }));
      }
    } catch (err) {
      setError('AI verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const proceedToDetails = () => {
    if (!verificationResult?.authentic || !verificationResult?.relevant) {
      setError('Please ensure your image clearly shows a civic issue');
      return;
    }
    setStep('details');
  };

  const handleFormSubmit = () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Please fill in all required fields');
      return;
    }
    setStep('preview');
  };

  const submitIssue = async () => {
    setLoading(true);
    
    try {
      if (!state.user?.id) {
        setStep('login-required');
        setLoading(false);
        return;
      }

      const issueData = {
        ...formData,
        image: imagePreview,
        department: formData.department || verificationResult?.suggestedDepartment || 'General'
      };
      
      const newIssue = await apiService.createIssue(issueData, state.user.id);
      dispatch({ type: 'ADD_ISSUE', payload: newIssue });
      
      // Show success notification
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: {
          id: Date.now().toString(),
          title: 'Issue Reported Successfully',
          message: `Your report "${formData.title}" has been submitted and will be reviewed soon.`,
          type: 'success',
          timestamp: new Date().toISOString(),
          read: false
        }
      });
      
      setStep('success');
    } catch (err) {
      setError('Failed to submit issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStepProgress = () => {
    const steps: ReportStep[] = ['permission', 'capture', 'verify', 'details', 'preview'];
    return ((steps.indexOf(step) + 1) / steps.length) * 100;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" size="sm" onClick={goBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="font-semibold">Report Issue</h1>
            <div className="w-16" /> {/* Spacer for centering */}
          </div>
          
          {step !== 'success' && (
            <Progress value={getStepProgress()} className="h-2" />
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {/* Step 1: Location Permission */}
          {step === 'permission' && (
            <motion.div
              key="permission"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-6"
            >
              <div className="bg-blue-100 rounded-full p-6 w-24 h-24 mx-auto flex items-center justify-center">
                <MapPin className="w-10 h-10 text-blue-600" />
              </div>
              
              <div>
                <h2 className="text-xl font-bold mb-2">Enable Location Access</h2>
                <p className="text-gray-600 mb-6">
                  We need your location to accurately categorize and route your issue to the right department.
                </p>
              </div>

              <Button 
                onClick={handleLocationPermission}
                disabled={loading}
                size="lg"
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Getting Location...
                  </>
                ) : (
                  'Allow Location Access'
                )}
              </Button>

              <p className="text-xs text-gray-500">
                Your location data is used only for this report and is not stored permanently.
              </p>
            </motion.div>
          )}

          {/* Step 2: Image Capture */}
          {step === 'capture' && (
            <motion.div
              key="capture"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-6"
            >
              <div className="bg-green-100 rounded-full p-6 w-24 h-24 mx-auto flex items-center justify-center">
                <Camera className="w-10 h-10 text-green-600" />
              </div>
              
              <div>
                <h2 className="text-xl font-bold mb-2">Capture Evidence</h2>
                <p className="text-gray-600 mb-6">
                  Take a clear photo of the issue. Our AI will verify its authenticity and relevance.
                </p>
              </div>

              <div className="space-y-4">
                <Button 
                  onClick={handleImageCapture}
                  size="lg"
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Take Photo
                </Button>
                
                <Button 
                  onClick={handleImageCapture}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Choose from Gallery
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelection}
                className="hidden"
                capture="environment"
              />

              <div className="text-sm text-gray-500 space-y-1">
                <p>Tips for better results:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Ensure good lighting</li>
                  <li>Focus on the specific issue</li>
                  <li>Include surrounding context</li>
                </ul>
              </div>
            </motion.div>
          )}

          {/* Step 3: AI Verification */}
          {step === 'verify' && (
            <motion.div
              key="verify"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {imagePreview && (
                <div className="text-center">
                  <img 
                    src={imagePreview} 
                    alt="Captured issue" 
                    className="w-full max-w-md mx-auto rounded-lg shadow-md"
                  />
                </div>
              )}

              <div className="text-center">
                <div className="bg-purple-100 rounded-full p-6 w-24 h-24 mx-auto flex items-center justify-center mb-4">
                  {loading ? (
                    <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
                  ) : (
                    <Eye className="w-10 h-10 text-purple-600" />
                  )}
                </div>
                
                <h2 className="text-xl font-bold mb-2">
                  {loading ? 'AI Verification in Progress...' : 'Verification Complete'}
                </h2>
                
                {loading ? (
                  <div className="space-y-2">
                    <p className="text-gray-600">Analyzing image authenticity and relevance</p>
                    <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      <span>This may take a few moments</span>
                    </div>
                  </div>
                ) : verificationResult ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className={`p-4 rounded-lg border ${
                        verificationResult.authentic ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                      }`}>
                        <div className="flex items-center space-x-2">
                          {verificationResult.authentic ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-red-600" />
                          )}
                          <span className="font-medium">
                            {verificationResult.authentic ? 'Authentic' : 'Not Authentic'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          Image verification result
                        </p>
                      </div>

                      <div className={`p-4 rounded-lg border ${
                        verificationResult.relevant ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                      }`}>
                        <div className="flex items-center space-x-2">
                          {verificationResult.relevant ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-red-600" />
                          )}
                          <span className="font-medium">
                            {verificationResult.relevant ? 'Relevant' : 'Not Relevant'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          Civic issue detected
                        </p>
                      </div>
                    </div>

                    {verificationResult.suggestedDepartment && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm font-medium text-blue-900">
                          Suggested Department: {verificationResult.suggestedDepartment}
                        </p>
                        <p className="text-xs text-blue-700 mt-1">
                          Confidence: {Math.round(verificationResult.confidence * 100)}%
                        </p>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Button 
                        onClick={proceedToDetails}
                        disabled={!verificationResult.authentic || !verificationResult.relevant}
                        size="lg"
                        className="w-full"
                      >
                        Continue to Details
                      </Button>
                      
                      <Button 
                        onClick={() => setStep('capture')}
                        variant="outline"
                        size="lg"
                        className="w-full"
                      >
                        Take Another Photo
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.div>
          )}

          {/* Step 4: Issue Details */}
          {step === 'details' && (
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold mb-2">Issue Details</h2>
                <p className="text-gray-600">Provide information about the issue</p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Issue Title *</Label>
                  <Input
                    id="title"
                    placeholder="Brief descriptive title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Detailed description of the issue, including any safety concerns or impact"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="mt-2 min-h-[120px]"
                  />
                </div>

                <div>
                  <Label htmlFor="department">Department (Optional)</Label>
                  <Select
                    value={formData.department}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, department: value }))}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select department or leave blank for auto-assignment" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {verificationResult?.suggestedDepartment && (
                    <p className="text-sm text-blue-600 mt-1">
                      AI suggests: {verificationResult.suggestedDepartment}
                    </p>
                  )}
                </div>

                <div>
                  <Label>Location</Label>
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{formData.location.address}</span>
                    </div>
                  </div>
                </div>
              </div>

              <Button 
                onClick={handleFormSubmit}
                size="lg"
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                Continue to Preview
              </Button>
            </motion.div>
          )}

          {/* Step 5: Preview & Submit */}
          {step === 'preview' && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold mb-2">Review & Submit</h2>
                <p className="text-gray-600">Please review your report before submitting</p>
              </div>

              <div className="bg-white border rounded-lg p-6 space-y-4">
                {imagePreview && (
                  <div>
                    <img 
                      src={imagePreview} 
                      alt="Issue evidence" 
                      className="w-full max-w-sm mx-auto rounded-lg"
                    />
                  </div>
                )}

                <div>
                  <h3 className="font-semibold">{formData.title}</h3>
                  <p className="text-gray-600 mt-1">{formData.description}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <span className="text-sm font-medium text-gray-500">Department:</span>
                    <p>{formData.department || verificationResult?.suggestedDepartment || 'Auto-assigned'}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Location:</span>
                    <p className="text-sm">{formData.location.address}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={submitIssue}
                  disabled={loading}
                  size="lg"
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Issue Report'
                  )}
                </Button>
                
                <Button 
                  onClick={() => setStep('details')}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  Edit Details
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 6: Success */}
          {step === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-6"
            >
              <div className="bg-green-100 rounded-full p-6 w-24 h-24 mx-auto flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              
              <div>
                <h2 className="text-xl font-bold mb-2 text-green-800">Report Submitted Successfully!</h2>
                <p className="text-gray-600 mb-4">
                  Your issue has been reported and will be reviewed by the appropriate department.
                </p>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="font-medium text-blue-900">Issue ID: #{Date.now().toString().slice(-6)}</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Save this ID to track your report's progress
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'home' })}
                  size="lg"
                  className="w-full"
                >
                  Return to Home
                </Button>
                
                <Button 
                  onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'my-issues' })}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  View My Reports
                </Button>
              </div>
            </motion.div>
          )}

          {/* Login Required Step */}
          {step === 'login-required' && (
            <motion.div
              key="login-required"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-6"
            >
              <div className="bg-orange-100 rounded-full p-6 w-24 h-24 mx-auto flex items-center justify-center">
                <User className="w-10 h-10 text-orange-600" />
              </div>
              
              <div>
                <h2 className="text-xl font-bold mb-2 text-orange-800">Login Required</h2>
                <p className="text-gray-600 mb-4">
                  You need to be logged in to submit issue reports. This helps us track progress and send you updates.
                </p>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="font-medium text-blue-900">Your report details have been saved</p>
                  <p className="text-sm text-blue-700 mt-1">
                    After logging in, you can continue where you left off
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'auth' })}
                  size="lg"
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Login to Continue
                </Button>
                
                <Button 
                  onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'home' })}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  Return to Home
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mt-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
};