import React, { useState, useEffect, useCallback } from 'react';
import { Brain, TrendingUp, Target, Lightbulb, Calendar, Heart, BarChart3, Zap, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface InsightData {
  moodTrends: Array<{ date: string; mood: number; emoji: string }>;
  stressPatterns: Array<{ trigger: string; frequency: number }>;
  wellnessScore: number;
  recommendations: Array<{ type: string; title: string; description: string; priority: 'high' | 'medium' | 'low' }>;
  achievements: Array<{ title: string; description: string; unlocked_at: string }>;
  personalizedAffirmations: string[];
  lastUpdated: Date;
}

export const AIInsights: React.FC = () => {
  const [insights, setInsights] = useState<InsightData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'mood' | 'recommendations' | 'achievements'>('overview');
  const [isMobile, setIsMobile] = useState(false);
  
  const { user } = useAuth();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const fetchInsights = useCallback(async (forceRefresh = false) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      
      // First check if we have cached insights
      const cachedInsights = localStorage.getItem('aiInsights');
      const cachedTimestamp = localStorage.getItem('aiInsightsTimestamp');
      
      // Use cached data if it's less than 24 hours old and not forcing refresh
      if (cachedInsights && cachedTimestamp && !forceRefresh) {
        const timestamp = parseInt(cachedTimestamp);
        const now = Date.now();
        
        // If cache is less than 24 hours old
        if (now - timestamp < 24 * 60 * 60 * 1000) {
          setInsights(JSON.parse(cachedInsights));
          setLoading(false);
          return;
        }
      }
      
      // Fetch user data for analysis
      const [moodData, gratitudeData, ventData, selfCareData, mindfulnessData] = await Promise.all([
        supabase
          .from('mood_checkins')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('gratitude_entries')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('vent_entries')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('self_care_activities')
          .select('*')
          .eq('user_id', user.id)
          .eq('completed', true)
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('mindfulness_sessions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30)
      ]);
      
      // Process mood data for trends
      const moodTrends = processMoodData(moodData.data || []);
      
      // Generate stress patterns from vent entries
      const stressPatterns = processVentData(ventData.data || []);
      
      // Calculate overall wellness score
      const wellnessScore = calculateWellnessScore(
        moodData.data || [], 
        gratitudeData.data || [], 
        selfCareData.data || [],
        mindfulnessData.data || []
      );
      
      // Generate personalized recommendations
      const recommendations = generateRecommendations(
        moodTrends,
        stressPatterns,
        wellnessScore,
        gratitudeData.data?.length || 0,
        selfCareData.data?.length || 0,
        mindfulnessData.data?.length || 0
      );
      
      // Generate achievements
      const achievements = generateAchievements(
        moodData.data || [],
        gratitudeData.data || [],
        selfCareData.data || [],
        mindfulnessData.data || []
      );
      
      // Generate personalized affirmations
      const personalizedAffirmations = generateAffirmations(
        moodTrends,
        stressPatterns,
        wellnessScore
      );
      
      // Create insights object
      const insightsData: InsightData = {
        moodTrends,
        stressPatterns,
        wellnessScore,
        recommendations,
        achievements,
        personalizedAffirmations,
        lastUpdated: new Date()
      };
      
      // Cache the insights
      localStorage.setItem('aiInsights', JSON.stringify(insightsData));
      localStorage.setItem('aiInsightsTimestamp', Date.now().toString());
      
      setInsights(insightsData);
    } catch (error) {
      console.error('Error fetching insights:', error);
      setError('Failed to generate insights. Please try again later.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    fetchInsights();
    
    // Set up daily refresh
    const checkForDailyRefresh = () => {
      const lastRefreshStr = localStorage.getItem('aiInsightsTimestamp');
      if (lastRefreshStr) {
        const lastRefresh = new Date(parseInt(lastRefreshStr));
        const now = new Date();
        
        // If last refresh was yesterday or earlier, refresh
        if (lastRefresh.getDate() !== now.getDate() || 
            lastRefresh.getMonth() !== now.getMonth() || 
            lastRefresh.getFullYear() !== now.getFullYear()) {
          fetchInsights(true);
        }
      }
    };
    
    // Check for refresh on load
    checkForDailyRefresh();
    
    // Set up interval to check for refresh (every hour)
    const refreshInterval = setInterval(checkForDailyRefresh, 60 * 60 * 1000);
    
    return () => clearInterval(refreshInterval);
  }, [fetchInsights]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchInsights(true);
  };

  // Process mood data to extract trends
  const processMoodData = (moodData: any[]) => {
    const moodMap: Record<string, number> = {
      '😄': 5,
      '😊': 4,
      '😐': 3,
      '😔': 2,
      '😢': 1
    };
    
    return moodData.map(entry => ({
      date: new Date(entry.created_at).toLocaleDateString(),
      mood: moodMap[entry.mood_emoji] || 3,
      emoji: entry.mood_emoji
    })).reverse();
  };

  // Process vent data to identify stress patterns
  const processVentData = (ventData: any[]) => {
    const commonTriggers = [
      'work', 'job', 'boss', 'deadline', 'stress', 'anxiety',
      'relationship', 'partner', 'family', 'friend',
      'health', 'sleep', 'tired', 'exhausted',
      'money', 'financial', 'bills', 'debt'
    ];
    
    const triggerCounts: Record<string, number> = {};
    
    ventData.forEach(entry => {
      const message = entry.message.toLowerCase();
      commonTriggers.forEach(trigger => {
        if (message.includes(trigger)) {
          triggerCounts[trigger] = (triggerCounts[trigger] || 0) + 1;
        }
      });
    });
    
    return Object.entries(triggerCounts)
      .map(([trigger, frequency]) => ({ trigger, frequency }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 5);
  };

  // Calculate overall wellness score
  const calculateWellnessScore = (
    moodData: any[],
    gratitudeData: any[],
    selfCareData: any[],
    mindfulnessData: any[]
  ) => {
    // Base score
    let score = 65;
    
    // Mood impact (up to +/- 15 points)
    if (moodData.length > 0) {
      const moodMap: Record<string, number> = {
        '😄': 5,
        '😊': 4,
        '😐': 3,
        '😔': 2,
        '😢': 1
      };
      
      const recentMoods = moodData.slice(0, 5);
      const avgMood = recentMoods.reduce((sum, entry) => sum + (moodMap[entry.mood_emoji] || 3), 0) / recentMoods.length;
      score += (avgMood - 3) * 7.5; // Scale to +/- 15 points
    }
    
    // Activity impact (up to +20 points)
    const activityCount = gratitudeData.length + selfCareData.length + mindfulnessData.length;
    score += Math.min(activityCount * 2, 20);
    
    // Ensure score is between 0-100
    return Math.min(Math.max(Math.round(score), 0), 100);
  };

  // Generate personalized recommendations
  const generateRecommendations = (
    moodTrends: any[],
    stressPatterns: any[],
    wellnessScore: number,
    gratitudeCount: number,
    selfCareCount: number,
    mindfulnessCount: number
  ) => {
    const recommendations = [];
    
    // Low mood recommendations
    if (moodTrends.length > 0) {
      const recentMoods = moodTrends.slice(-3);
      const avgRecentMood = recentMoods.reduce((sum, entry) => sum + entry.mood, 0) / recentMoods.length;
      
      if (avgRecentMood < 3) {
        recommendations.push({
          type: 'mood',
          title: 'Boost Your Mood',
          description: 'Your recent mood entries show you might benefit from mood-lifting activities. Try a 10-minute walk outside or listen to uplifting music.',
          priority: 'high' as const
        });
      }
    }
    
    // Stress pattern recommendations
    if (stressPatterns.length > 0) {
      const topStressor = stressPatterns[0];
      
      if (topStressor.trigger === 'work' || topStressor.trigger === 'job' || topStressor.trigger === 'deadline') {
        recommendations.push({
          type: 'stress',
          title: 'Work Stress Management',
          description: 'Work appears to be a common stressor. Try implementing the Pomodoro technique (25 min work, 5 min break) and setting clearer boundaries.',
          priority: 'high' as const
        });
      } else if (topStressor.trigger === 'relationship' || topStressor.trigger === 'partner' || topStressor.trigger === 'family') {
        recommendations.push({
          type: 'stress',
          title: 'Relationship Balance',
          description: 'Relationship stress appears frequently in your entries. Consider practicing assertive communication and setting healthy boundaries.',
          priority: 'medium' as const
        });
      }
    }
    
    // Activity-based recommendations
    if (gratitudeCount < 3) {
      recommendations.push({
        type: 'gratitude',
        title: 'Start a Gratitude Practice',
        description: 'Regular gratitude journaling can significantly improve your outlook. Try writing down 3 things you\'re grateful for each day.',
        priority: 'medium' as const
      });
    }
    
    if (selfCareCount < 3) {
      recommendations.push({
        type: 'selfcare',
        title: 'Prioritize Self-Care',
        description: 'You haven\'t logged many self-care activities. Even 5-10 minutes of intentional self-care daily can make a big difference.',
        priority: 'high' as const
      });
    }
    
    if (mindfulnessCount < 2) {
      recommendations.push({
        type: 'mindfulness',
        title: 'Incorporate Mindfulness',
        description: 'Adding brief mindfulness sessions to your routine can reduce stress and improve focus. Start with just 5 minutes daily.',
        priority: 'medium' as const
      });
    }
    
    // General wellness recommendations
    if (wellnessScore < 70) {
      recommendations.push({
        type: 'general',
        title: 'Wellness Routine Reset',
        description: 'Your overall wellness score suggests you might benefit from establishing a more consistent daily wellness routine.',
        priority: 'high' as const
      });
    }
    
    // Add a positive recommendation if doing well
    if (wellnessScore > 80) {
      recommendations.push({
        type: 'general',
        title: 'Maintain Your Momentum',
        description: 'You\'re doing great! Consider sharing your wellness practices with others or trying something new to keep your routine fresh.',
        priority: 'low' as const
      });
    }
    
    return recommendations;
  };

  // Generate achievements based on user activity
  const generateAchievements = (
    moodData: any[],
    gratitudeData: any[],
    selfCareData: any[],
    mindfulnessData: any[]
  ) => {
    const achievements = [];
    
    // Mood tracking achievements
    if (moodData.length >= 1) {
      achievements.push({
        title: 'Mood Tracker',
        description: 'Completed your first mood check-in',
        unlocked_at: moodData[moodData.length - 1].created_at
      });
    }
    
    if (moodData.length >= 7) {
      achievements.push({
        title: 'Mood Master',
        description: 'Tracked your mood 7+ times',
        unlocked_at: moodData[moodData.length - 7].created_at
      });
    }
    
    // Gratitude achievements
    if (gratitudeData.length >= 1) {
      achievements.push({
        title: 'Gratitude Beginner',
        description: 'Wrote your first gratitude entry',
        unlocked_at: gratitudeData[gratitudeData.length - 1].created_at
      });
    }
    
    if (gratitudeData.length >= 5) {
      achievements.push({
        title: 'Gratitude Enthusiast',
        description: 'Completed 5+ gratitude entries',
        unlocked_at: gratitudeData[gratitudeData.length - 5].created_at
      });
    }
    
    // Self-care achievements
    if (selfCareData.length >= 1) {
      achievements.push({
        title: 'Self-Care Starter',
        description: 'Completed your first self-care activity',
        unlocked_at: selfCareData[selfCareData.length - 1].created_at
      });
    }
    
    if (selfCareData.length >= 5) {
      achievements.push({
        title: 'Self-Care Superstar',
        description: 'Completed 5+ self-care activities',
        unlocked_at: selfCareData[selfCareData.length - 5].created_at
      });
    }
    
    // Mindfulness achievements
    if (mindfulnessData.length >= 1) {
      achievements.push({
        title: 'Mindfulness Explorer',
        description: 'Completed your first mindfulness session',
        unlocked_at: mindfulnessData[mindfulnessData.length - 1].created_at
      });
    }
    
    if (mindfulnessData.length >= 3) {
      achievements.push({
        title: 'Mindfulness Practitioner',
        description: 'Completed 3+ mindfulness sessions',
        unlocked_at: mindfulnessData[mindfulnessData.length - 3].created_at
      });
    }
    
    // Overall wellness achievements
    const totalActivities = moodData.length + gratitudeData.length + selfCareData.length + mindfulnessData.length;
    
    if (totalActivities >= 10) {
      achievements.push({
        title: 'Wellness Enthusiast',
        description: 'Completed 10+ wellness activities',
        unlocked_at: new Date().toISOString()
      });
    }
    
    if (totalActivities >= 25) {
      achievements.push({
        title: 'Wellness Warrior',
        description: 'Completed 25+ wellness activities',
        unlocked_at: new Date().toISOString()
      });
    }
    
    return achievements;
  };

  // Generate personalized affirmations
  const generateAffirmations = (
    moodTrends: any[],
    stressPatterns: any[],
    wellnessScore: number
  ) => {
    const affirmations = [
      "I am capable of handling whatever challenges come my way.",
      "Every day, I am growing stronger and more resilient.",
      "I choose to focus on what I can control and let go of what I cannot.",
      "I am worthy of love, respect, and all the good things life has to offer.",
      "My thoughts and feelings are valid, and I trust myself to make good decisions."
    ];
    
    // Add mood-based affirmations
    if (moodTrends.length > 0) {
      const recentMoods = moodTrends.slice(-3);
      const avgRecentMood = recentMoods.reduce((sum, entry) => sum + entry.mood, 0) / recentMoods.length;
      
      if (avgRecentMood < 3) {
        affirmations.push(
          "It's okay not to be okay. I give myself permission to feel and heal.",
          "This difficult time is temporary. I have overcome challenges before and will do so again."
        );
      } else if (avgRecentMood >= 4) {
        affirmations.push(
          "I celebrate my joy and allow myself to fully experience positive emotions.",
          "My positive energy ripples outward and lifts those around me."
        );
      }
    }
    
    // Add stress-based affirmations
    if (stressPatterns.length > 0) {
      const topStressor = stressPatterns[0];
      
      if (topStressor.trigger === 'work' || topStressor.trigger === 'job' || topStressor.trigger === 'deadline') {
        affirmations.push(
          "I set healthy boundaries between my work and personal life.",
          "I am productive and efficient while maintaining my well-being."
        );
      } else if (topStressor.trigger === 'relationship' || topStressor.trigger === 'partner' || topStressor.trigger === 'family') {
        affirmations.push(
          "I communicate my needs clearly and respectfully.",
          "I deserve relationships that are supportive and nurturing."
        );
      }
    }
    
    // Add general wellness affirmations
    if (wellnessScore < 70) {
      affirmations.push(
        "Small steps lead to big changes. I celebrate each step forward.",
        "I am committed to my well-being and make choices that support my health."
      );
    } else {
      affirmations.push(
        "I am proud of the progress I've made in my wellness journey.",
        "I am a positive force in my own life and in the lives of others."
      );
    }
    
    // Shuffle and return 5 affirmations
    return shuffleArray(affirmations).slice(0, 5);
  };

  // Helper function to shuffle array
  const shuffleArray = (array: any[]) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-purple-700">Analyzing your wellness data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-red-700 mb-4">Unable to Generate Insights</h2>
          <p className="text-red-600 mb-6">{error}</p>
          <Button onClick={handleRefresh}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <Card className="bg-gradient-to-r from-indigo-50 via-purple-50 to-blue-50 border-indigo-200 shadow-xl">
        <CardContent className="text-center py-12">
          <div className="text-5xl mb-6">🧠</div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
            AI Wellness Insights
          </h1>
          <p className="text-xl text-gray-700 mb-8 max-w-3xl mx-auto">
            Personalized analysis of your wellness journey, powered by advanced AI. Discover patterns, track progress, and get tailored recommendations.
          </p>
          <div className="flex justify-center">
            <Button 
              onClick={handleRefresh} 
              disabled={refreshing}
              className="flex items-center space-x-2"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh Insights'}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Wellness Score */}
      <Card className="bg-gradient-to-br from-white to-purple-50/30">
        <CardContent className="py-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-center md:text-left mb-6 md:mb-0">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-2">
                Your Wellness Score
              </h2>
              <p className="text-gray-600 max-w-md">
                Based on your mood patterns, activity frequency, and overall engagement with wellness practices.
              </p>
            </div>
            
            <div className="relative w-48 h-48">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  {insights?.wellnessScore || 0}
                </div>
              </div>
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle 
                  cx="50" 
                  cy="50" 
                  r="45" 
                  fill="none" 
                  stroke="#e2e8f0" 
                  strokeWidth="10" 
                />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="45" 
                  fill="none" 
                  stroke="url(#gradient)" 
                  strokeWidth="10" 
                  strokeDasharray="283" 
                  strokeDashoffset={283 - (283 * (insights?.wellnessScore || 0) / 100)} 
                  transform="rotate(-90 50 50)" 
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-white rounded-lg p-1 shadow-md border border-purple-100 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-all duration-200 ${
            activeTab === 'overview'
              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-purple-50'
          }`}
        >
          <Brain size={isMobile ? 14 : 16} />
          <span className="font-medium text-xs sm:text-sm">Overview</span>
        </button>
        <button
          onClick={() => setActiveTab('mood')}
          className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-all duration-200 ${
            activeTab === 'mood'
              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-purple-50'
          }`}
        >
          <Heart size={isMobile ? 14 : 16} />
          <span className="font-medium text-xs sm:text-sm">Mood Analysis</span>
        </button>
        <button
          onClick={() => setActiveTab('recommendations')}
          className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-all duration-200 ${
            activeTab === 'recommendations'
              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-purple-50'
          }`}
        >
          <Lightbulb size={isMobile ? 14 : 16} />
          <span className="font-medium text-xs sm:text-sm">Recommendations</span>
        </button>
        <button
          onClick={() => setActiveTab('achievements')}
          className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-all duration-200 ${
            activeTab === 'achievements'
              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-purple-50'
          }`}
        >
          <Target size={isMobile ? 14 : 16} />
          <span className="font-medium text-xs sm:text-sm">Achievements</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Personalized Affirmations */}
            <Card className="bg-gradient-to-br from-white to-purple-50/30">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap size={24} className="text-purple-600" />
                  <span>Personalized Affirmations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insights?.personalizedAffirmations.map((affirmation, index) => (
                    <div key={index} className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-100">
                      <p className="text-purple-700 italic">"{affirmation}"</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Recommendations */}
            <Card className="bg-gradient-to-br from-white to-purple-50/30">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Lightbulb size={24} className="text-purple-600" />
                  <span>Top Recommendations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {insights?.recommendations.filter(r => r.priority === 'high').slice(0, 2).map((recommendation, index) => (
                    <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                      <h3 className="font-semibold text-gray-900 mb-2">{recommendation.title}</h3>
                      <p className="text-gray-700">{recommendation.description}</p>
                    </div>
                  ))}
                  {insights?.recommendations.filter(r => r.priority === 'high').length === 0 && (
                    <div className="text-center py-4">
                      <p className="text-gray-600">No high-priority recommendations at this time. Keep up the good work!</p>
                    </div>
                  )}
                </div>
                <div className="mt-4 text-center">
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveTab('recommendations')}
                    className="flex items-center space-x-2"
                  >
                    <span>View All Recommendations</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Achievements */}
            <Card className="bg-gradient-to-br from-white to-purple-50/30">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target size={24} className="text-purple-600" />
                  <span>Recent Achievements</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insights?.achievements.slice(0, 4).map((achievement, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                      <div className="text-2xl">🏆</div>
                      <div>
                        <div className="font-semibold text-gray-900">{achievement.title}</div>
                        <div className="text-sm text-gray-600">{achievement.description}</div>
                      </div>
                    </div>
                  ))}
                  {insights?.achievements.length === 0 && (
                    <div className="col-span-2 text-center py-4">
                      <p className="text-gray-600">Continue your wellness journey to unlock achievements!</p>
                    </div>
                  )}
                </div>
                {insights?.achievements.length > 0 && (
                  <div className="mt-4 text-center">
                    <Button 
                      variant="outline" 
                      onClick={() => setActiveTab('achievements')}
                      className="flex items-center space-x-2"
                    >
                      <span>View All Achievements</span>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* Mood Analysis Tab */}
        {activeTab === 'mood' && (
          <>
            {/* Mood Trends */}
            <Card className="bg-gradient-to-br from-white to-purple-50/30">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Heart size={24} className="text-purple-600" />
                  <span>Mood Trends</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {insights?.moodTrends.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600">No mood data available yet. Start tracking your mood to see trends!</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="h-64 relative">
                      <div className="absolute inset-0 flex items-end">
                        {insights?.moodTrends.slice(-14).map((entry, index) => (
                          <div key={index} className="flex-1 flex flex-col items-center">
                            <div 
                              className="w-full bg-gradient-to-t from-purple-500 to-blue-500 rounded-t-lg"
                              style={{ height: `${entry.mood * 20}%` }}
                            ></div>
                            <div className="text-lg mt-2">{entry.emoji}</div>
                            <div className="text-xs text-gray-500 mt-1">{entry.date.split('/').slice(0, 2).join('/')}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border border-purple-100">
                      <h3 className="font-semibold text-gray-900 mb-2">Mood Analysis</h3>
                      <p className="text-gray-700">
                        {insights?.moodTrends.length > 0 && insights?.moodTrends.slice(-7).some(entry => entry.mood >= 4) 
                          ? "You've had some positive mood days recently! Notice what contributed to those good days and try to incorporate more of those elements."
                          : "Your recent mood trends suggest you might benefit from more mood-boosting activities like exercise, social connection, or time in nature."}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Stress Patterns */}
            <Card className="bg-gradient-to-br from-white to-purple-50/30">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp size={24} className="text-purple-600" />
                  <span>Stress Patterns</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {insights?.stressPatterns.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600">No stress patterns identified yet. Continue using the vent space to track stressors.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {insights?.stressPatterns.map((pattern, index) => (
                        <div key={index} className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-100">
                          <h3 className="font-semibold text-gray-900 mb-2">"{pattern.trigger}"</h3>
                          <div className="flex items-center space-x-2">
                            <div className="text-sm text-gray-600">Mentioned {pattern.frequency} times</div>
                            <div className="flex-1 h-2 bg-gray-200 rounded-full">
                              <div 
                                className="h-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                                style={{ width: `${Math.min(pattern.frequency * 20, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border border-purple-100">
                      <h3 className="font-semibold text-gray-900 mb-2">Stress Management Insight</h3>
                      <p className="text-gray-700">
                        {insights?.stressPatterns.length > 0 
                          ? `Your entries show "${insights.stressPatterns[0].trigger}" as a common stressor. Consider targeted stress management techniques for this specific area.`
                          : "No significant stress patterns detected. Continue monitoring to identify potential stressors."}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* Recommendations Tab */}
        {activeTab === 'recommendations' && (
          <Card className="bg-gradient-to-br from-white to-purple-50/30">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lightbulb size={24} className="text-purple-600" />
                <span>Personalized Recommendations</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {insights?.recommendations.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">Continue using the app to receive personalized recommendations!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* High Priority */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
                      High Priority
                    </h3>
                    <div className="space-y-3">
                      {insights?.recommendations.filter(r => r.priority === 'high').map((recommendation, index) => (
                        <div key={index} className="p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border border-red-100">
                          <h4 className="font-semibold text-gray-900 mb-1">{recommendation.title}</h4>
                          <p className="text-gray-700">{recommendation.description}</p>
                        </div>
                      ))}
                      {insights?.recommendations.filter(r => r.priority === 'high').length === 0 && (
                        <p className="text-gray-600 italic">No high-priority recommendations at this time.</p>
                      )}
                    </div>
                  </div>
                  
                  {/* Medium Priority */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <span className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></span>
                      Medium Priority
                    </h3>
                    <div className="space-y-3">
                      {insights?.recommendations.filter(r => r.priority === 'medium').map((recommendation, index) => (
                        <div key={index} className="p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg border border-yellow-100">
                          <h4 className="font-semibold text-gray-900 mb-1">{recommendation.title}</h4>
                          <p className="text-gray-700">{recommendation.description}</p>
                        </div>
                      ))}
                      {insights?.recommendations.filter(r => r.priority === 'medium').length === 0 && (
                        <p className="text-gray-600 italic">No medium-priority recommendations at this time.</p>
                      )}
                    </div>
                  </div>
                  
                  {/* Low Priority */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
                      Suggestions
                    </h3>
                    <div className="space-y-3">
                      {insights?.recommendations.filter(r => r.priority === 'low').map((recommendation, index) => (
                        <div key={index} className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                          <h4 className="font-semibold text-gray-900 mb-1">{recommendation.title}</h4>
                          <p className="text-gray-700">{recommendation.description}</p>
                        </div>
                      ))}
                      {insights?.recommendations.filter(r => r.priority === 'low').length === 0 && (
                        <p className="text-gray-600 italic">No additional suggestions at this time.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <Card className="bg-gradient-to-br from-white to-purple-50/30">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target size={24} className="text-purple-600" />
                <span>Your Achievements</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {insights?.achievements.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">Continue your wellness journey to unlock achievements!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insights?.achievements.map((achievement, index) => (
                    <div key={index} className="flex items-center space-x-3 p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg border border-yellow-100">
                      <div className="text-3xl">🏆</div>
                      <div>
                        <div className="font-semibold text-gray-900">{achievement.title}</div>
                        <div className="text-sm text-gray-600">{achievement.description}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          Unlocked: {new Date(achievement.unlocked_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Last Updated */}
      <div className="text-center text-sm text-gray-500">
        Last updated: {insights?.lastUpdated ? new Date(insights.lastUpdated).toLocaleString() : 'Never'} • Updates daily
      </div>
    </div>
  );
};