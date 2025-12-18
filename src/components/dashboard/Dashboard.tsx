import React from 'react';
import { Calendar, TrendingUp, Heart, BookOpen, Users, MessageCircle, Shield, UserCheck, Building, Brain, Target, Shuffle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { useUserData } from '../../hooks/useUserData';
import { useCompany } from '../../hooks/useCompany';
import { EmployeeInvitationAcceptance } from '../company/EmployeeInvitationAcceptance';
import { CompanyRequestsAcceptance } from '../company/CompanyRequestsAcceptance';

type DashboardProps = {
  user: any;
  onViewChange: (view: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onViewChange }) => {
  const { insights, loading } = useUserData();
  const { isCompanyAdmin, isCompanyEmployee } = useCompany();

  const quickActions = [
    { id: 'buddy', label: 'Wellness Buddy', icon: Users, color: 'bg-purple-100 text-purple-600' },
    { id: 'insights', label: 'AI Insights', icon: Brain, color: 'bg-indigo-100 text-indigo-600' },
    { id: 'quests', label: 'Personal Quests', icon: Target, color: 'bg-green-100 text-green-600' },
    { id: 'mood', label: 'Mood Check-in', icon: Heart, color: 'bg-red-100 text-red-600' },
    { id: 'gratitude', label: 'Gratitude Journal', icon: BookOpen, color: 'bg-green-100 text-green-600' },
    { id: 'progress', label: 'Progress Tracker', icon: TrendingUp, color: 'bg-blue-100 text-blue-600' },
    { id: 'therapist', label: 'Book Therapist', icon: UserCheck, color: 'bg-indigo-100 text-indigo-600' },
    { id: 'vent', label: 'Vent Space', icon: MessageCircle, color: 'bg-blue-100 text-blue-600' },
    { id: 'selfcare', label: 'Self-Care Ideas', icon: Shuffle, color: 'bg-pink-100 text-pink-600' },
    { id: 'addiction', label: 'Recovery Journey', icon: Shield, color: 'bg-green-100 text-green-600' },
  ];

  // Add company dashboard to quick actions if user has company access
  if (isCompanyAdmin || isCompanyEmployee) {
    quickActions.unshift({
      id: 'company-dashboard',
      label: 'Company Dashboard',
      icon: Building,
      color: 'bg-blue-100 text-blue-600'
    });
  }

  const affirmations = [
    "I am capable of handling whatever challenges come my way with grace and strength.",
    "I choose to focus on what I can control and let go of what I cannot.",
    "I am worthy of love, respect, and all the good things life has to offer.",
    "My thoughts and feelings are valid, and I trust myself to make good decisions.",
    "I am growing stronger and wiser with each experience I encounter."
  ];

  const todaysAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];

  return (
    <div className="space-y-6">
      {/* Employee Invitations */}
      <EmployeeInvitationAcceptance />

      {/* Company Requests */}
      <CompanyRequestsAcceptance />

      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 rounded-xl p-6 sm:p-8 text-white shadow-xl">
        <h2 className="text-xl sm:text-2xl font-bold mb-2">Welcome back, {user?.name || 'Friend'}!</h2>
        <p className="text-blue-100">How are you feeling today? Let's nurture your mental wellness together.</p>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {quickActions.map(({ id, label, icon: Icon, color }) => (
            <Card key={id} hover className="cursor-pointer">
              <CardContent className="text-center py-4 sm:py-6 bg-gradient-to-br from-white to-purple-50/30">
                <button 
                  onClick={() => onViewChange(id)}
                  className={`w-10 h-10 sm:w-12 sm:h-12 ${color} rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3 hover:scale-110 transition-transform duration-200`}
                >
                  <Icon size={20} />
                </button>
                <button 
                  onClick={() => onViewChange(id)}
                  className="font-medium text-gray-900 hover:text-purple-600 transition-colors duration-200 text-xs sm:text-sm"
                >
                  {label}
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Today's Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>✨</span>
            <span>Your Wellness Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Loading your insights...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border border-purple-100">
                <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {insights.streak}
                </div>
                <div className="text-sm text-gray-600">Days Active</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg border border-purple-100">
                <div className="text-2xl font-bold">
                  {insights.todaysMood || '😊'}
                </div>
                <div className="text-sm text-gray-600">Today's Mood</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg border border-purple-100">
                <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  {insights.weeklyGratitudeCount}
                </div>
                <div className="text-sm text-gray-600">This Week's Gratitude</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-purple-100">
                <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  {insights.weeklyActivities}
                </div>
                <div className="text-sm text-gray-600">Weekly Activities</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daily Affirmation */}
      <Card className="bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50 border-purple-200">
        <CardContent className="text-center py-6 sm:py-8">
          <div className="text-3xl mb-3">🌸</div>
          <h3 className="text-lg font-semibold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-2">Today's Affirmation</h3>
          <p className="text-gray-700 text-base sm:text-lg italic mb-4 px-4">
            "{todaysAffirmation}"
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            className="shadow-md"
            onClick={() => onViewChange('affirmations')}
          >
            View More Affirmations
          </Button>
        </CardContent>
      </Card>

      {/* Gen Z Mental Health Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-r from-cyan-50 via-blue-50 to-purple-50 border-cyan-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>🧠</span>
              <span>AI-Powered Wellness</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center p-4 bg-white/80 rounded-lg border border-cyan-100">
                <div className="text-2xl mb-2">🤖</div>
                <h4 className="font-semibold text-gray-900 mb-2">AI Insights</h4>
                <p className="text-sm text-gray-600 mb-3">Get personalized wellness recommendations powered by AI</p>
                <Button size="sm" onClick={() => onViewChange('insights')}>
                  View AI Insights
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 via-pink-50 to-rose-50 border-purple-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>🎮</span>
              <span>Gamified Wellness</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center p-4 bg-white/80 rounded-lg border border-purple-100">
                <div className="text-2xl mb-2">🎯</div>
                <h4 className="font-semibold text-gray-900 mb-2">Personal Quests</h4>
                <p className="text-sm text-gray-600 mb-3">Gamified goals with streaks and achievements</p>
                <Button size="sm" onClick={() => onViewChange('quests')}>
                  Start Quests
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Social Features */}
      <Card className="bg-gradient-to-r from-green-50 via-emerald-50 to-teal-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>🤝</span>
            <span>Social Wellness</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="text-center p-4 bg-white/80 rounded-lg border border-cyan-100">
              <div className="text-2xl mb-2">👥</div>
              <h4 className="font-semibold text-gray-900 mb-2">Wellness Buddies</h4>
              <p className="text-sm text-gray-600 mb-3">Connect with like-minded wellness partners</p>
              <Button size="sm" onClick={() => onViewChange('buddy')}>
                Find Buddies
              </Button>
            </div>
            <div className="text-center p-4 bg-white/80 rounded-lg border border-cyan-100">
              <div className="text-2xl mb-2">🩺</div>
              <h4 className="font-semibold text-gray-900 mb-2">Professional Therapy</h4>
              <p className="text-sm text-gray-600 mb-3">Book sessions with licensed therapists</p>
              <Button size="sm" onClick={() => onViewChange('therapist')}>
                Book Session
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};