import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, Building2, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';

interface AuthFormProps {
  onSuccess: () => void;
}

type AccountType = 'individual' | 'company';

export const AuthForm: React.FC<AuthFormProps> = ({ onSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [accountType, setAccountType] = useState<AccountType>('individual');
  const [currentStep, setCurrentStep] = useState<'account-type' | 'details' | 'company-info'>('account-type');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    companySize: '1-10'
  });

  const { signUp, signIn, resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (showForgotPassword) {
        const { error } = await resetPassword(formData.email);
        if (error) {
          setError(error.message);
        } else {
          setSuccess('Password reset email sent! Check your inbox.');
        }
      } else if (isSignUp) {
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          return;
        }
        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters');
          return;
        }
        
        const { data, error } = await signUp(formData.email, formData.password, formData.name);
        if (error) {
          setError(error.message);
        } else {
          // If creating a company account, create the company after successful signup
          if (accountType === 'company' && data?.user) {
            try {
              const { error: companyError } = await supabase
                .from('companies')
                .insert({
                  name: formData.companyName,
                  admin_user_id: data.user.id,
                  plan_type: getCompanyPlanType(formData.companySize),
                  employee_limit: getEmployeeLimit(formData.companySize)
                });
              
              if (companyError) {
                console.error('Error creating company:', companyError);
                setError('Account created but company setup failed. You can create a company later.');
              } else {
                setSuccess('Company account created successfully! Please check your email to verify your account.');
              }
            } catch (companyError) {
              console.error('Error creating company:', companyError);
              setError('Account created but company setup failed. You can create a company later.');
            }
          } else {
            setSuccess('Account created! Please check your email to verify your account.');
          }
        }
      } else {
        const { error } = await signIn(formData.email, formData.password);
        if (error) {
          setError(error.message);
        } else {
          onSuccess();
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getCompanyPlanType = (size: string) => {
    switch (size) {
      case '1-50': return 'small_team';
      case '51-200': return 'professional';
      case '201-1000': return 'enterprise';
      case '1000+': return 'enterprise_plus';
      default: return 'small_team';
    }
  };

  const getEmployeeLimit = (size: string) => {
    switch (size) {
      case '1-50': return 50;
      case '51-200': return 200;
      case '201-1000': return 1000;
      case '1000+': return 5000;
      default: return 50;
    }
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', password: '', confirmPassword: '', companyName: '', companySize: '1-10' });
    setError(null);
    setSuccess(null);
    setShowForgotPassword(false);
    setCurrentStep('account-type');
    setAccountType('individual');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>
      
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 relative z-10">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xl">
            <span className="text-2xl">💜</span>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-700 bg-clip-text text-transparent mb-3">
            Bestieconnect
          </h1>
          <p className="text-purple-600 mt-2 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Transform your mental wellness journey with AI-powered insights, wellness buddies, and professional support for individuals and companies.
          </p>
        </div>

        <Card className="shadow-2xl border-purple-200 backdrop-blur-sm bg-white/95 relative z-10">
          <CardHeader>
            <CardTitle className="text-center">
              {showForgotPassword 
                ? 'Reset Password' 
                : isSignUp
                ? currentStep === 'account-type' 
                  ? 'Choose Account Type'
                  : currentStep === 'company-info'
                  ? 'Company Information'
                  : 'Create Account'
                : 'Welcome Back'
              }
            </CardTitle>
            {isSignUp && currentStep !== 'account-type' && (
              <div className="text-center">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Step {currentStep === 'details' ? '2' : '3'} of 3</span>
                  <span>{accountType === 'company' ? 'Company Account' : 'Individual Account'}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${currentStep === 'details' ? '66%' : '100%'}%` }}
                  />
                </div>
              </div>
            )}
          </CardHeader>
          
          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
                <AlertCircle size={16} className="text-red-600" />
                <span className="text-red-700 text-sm">{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <span className="text-green-700 text-sm">{success}</span>
              </div>
            )}

            {/* Account Type Selection for New Users */}
            {isSignUp && currentStep === 'account-type' && !showForgotPassword && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <p className="text-gray-600">What type of account would you like to create?</p>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setAccountType('individual');
                      setCurrentStep('details');
                    }}
                    className="p-6 text-left rounded-xl border-2 border-purple-200 hover:border-purple-300 hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 transition-all duration-200 group"
                  >
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200 shadow-lg">
                        <User size={24} className="text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Individual Account</h3>
                        <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                          Your personal wellness companion with mood tracking, AI insights, wellness buddies, professional therapy access, and personalized wellness programs.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">Mood Tracking</span>
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">AI Insights</span>
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Wellness Buddies</span>
                          <span className="px-2 py-1 bg-pink-100 text-pink-700 text-xs rounded-full">Therapy Access</span>
                        </div>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAccountType('company');
                      setCurrentStep('details');
                    }}
                    className="p-6 text-left rounded-xl border-2 border-blue-200 hover:border-blue-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-green-50 transition-all duration-200 group"
                  >
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200 shadow-lg">
                        <Building2 size={24} className="text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Company Account</h3>
                        <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                          Transform your workplace culture with comprehensive team analytics, employee wellness management, corporate wellness programs, and enterprise-grade mental health solutions.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">Team Analytics</span>
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Employee Management</span>
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">Wellness Programs</span>
                          <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-full">Enterprise Support</span>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && currentStep === 'details' && !showForgotPassword && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setCurrentStep('account-type')}
                      className="flex items-center space-x-1 text-sm hover:bg-purple-50 rounded-lg px-3 py-2"
                    >
                      <ArrowLeft size={16} />
                      <span>Back</span>
                    </Button>
                    <div className="flex items-center space-x-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        accountType === 'company' 
                          ? 'bg-gradient-to-r from-blue-500 to-green-600 shadow-md' 
                          : 'bg-gradient-to-r from-purple-500 to-blue-600 shadow-md'
                      }`}>
                        {accountType === 'company' ? (
                          <Building2 size={16} className="text-white" />
                        ) : (
                          <User size={16} className="text-white" />
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-700 capitalize">
                        {accountType} Account
                      </span>
                    </div>
                  </div>
                  
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-purple-50/30 transition-all duration-200"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>
              )}

              {(currentStep === 'details' || !isSignUp || showForgotPassword) && (
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-purple-50/30 transition-all duration-200"
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>
              )}
              
              {/* Company Information Step */}
              {isSignUp && currentStep === 'company-info' && accountType === 'company' && !showForgotPassword && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setCurrentStep('details')}
                      className="flex items-center space-x-1 text-sm hover:bg-purple-50 rounded-lg px-3 py-2"
                    >
                      <ArrowLeft size={16} />
                      <span>Back</span>
                    </Button>
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-600 rounded-xl flex items-center justify-center shadow-md">
                        <Building2 size={16} className="text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-700">Company Details</span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      <input
                        id="companyName"
                        type="text"
                        value={formData.companyName}
                        onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-purple-50/30 transition-all duration-200"
                        placeholder="Enter your company name"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="companySize" className="block text-sm font-medium text-gray-700 mb-1">
                      Company Size
                    </label>
                    <select
                      id="companySize"
                      value={formData.companySize}
                      onChange={(e) => setFormData({ ...formData, companySize: e.target.value })}
                      className="w-full px-3 py-3 border border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-purple-50/30 transition-all duration-200"
                      required
                    >
                      <option value="1-50">1-50 employees</option>
                      <option value="51-200">51-200 employees</option>
                      <option value="201-1000">201-1,000 employees</option>
                      <option value="1000+">1,000+ employees</option>
                    </select>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-green-50 p-4 rounded-xl border border-blue-200 shadow-sm">
                    <h4 className="font-medium text-blue-900 mb-2">What you'll get:</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Employee wellness dashboard and analytics</li>
                      <li>• Team mood tracking and engagement metrics</li>
                      <li>• HR integration and custom reporting</li>
                      <li>• Corporate wellness challenges and programs</li>
                      <li>• Bulk employee invitation system</li>
                    </ul>
                  </div>
                </>
              )}

              {!showForgotPassword && (currentStep === 'details' || currentStep === 'company-info' || !isSignUp) && (
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-10 pr-12 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-purple-50/30"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              {isSignUp && !showForgotPassword && (currentStep === 'details' || currentStep === 'company-info') && (
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      id="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-purple-50/30"
                      placeholder="Confirm your password"
                      required
                    />
                  </div>
                </div>
              )}

              {(currentStep === 'details' || currentStep === 'company-info' || !isSignUp || showForgotPassword) && (
                <Button
                  type="submit"
                  className="w-full py-3 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                  disabled={loading}
                >
                  {loading ? 'Loading...' : showForgotPassword ? 'Send Reset Email' : isSignUp ? 'Create Account' : 'Sign In'}
                </Button>
              )}

              {isSignUp && currentStep === 'details' && accountType === 'company' && (
                <Button
                  type="button"
                  onClick={() => setCurrentStep('company-info')}
                  className="w-full py-3 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  Continue
                </Button>
              )}
            </form>

            <div className="mt-6 space-y-3">
              {!showForgotPassword && (
                <>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-sm text-purple-600 hover:text-purple-700 transition-colors"
                    >
                      Forgot your password?
                    </button>
                  </div>
                  
                  <div className="text-center">
                    <span className="text-sm text-gray-600">
                      {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSignUp(!isSignUp);
                        resetForm();
                      }}
                      className="ml-1 text-sm text-purple-600 hover:text-purple-700 font-medium transition-colors"
                    >
                      {isSignUp ? 'Sign In' : 'Sign Up'}
                    </button>
                  </div>
                </>
              )}

              {showForgotPassword && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPassword(false);
                      resetForm();
                    }}
                    className="text-sm text-purple-600 hover:text-purple-700 transition-colors"
                  >
                    Back to Sign In
                  </button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};