import React, { useState, useEffect } from 'react';
import { TrendingUp, Calendar, Award, Target, Zap, Heart, Brain, Users, Star, ChevronRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  unlocked: boolean;
  progress: number;
  target: number;
}

interface WeeklyGoal {
  id: string;
  user_id: string;
  goal_type: string;
  target_value: number;
  current_value: number;
  week_start: string;
  completed: boolean;
  created_at: string;
}

interface UserStats {
  totalMoodCheckins: number;
  totalGratitudeEntries: number;
  totalVentEntries: number;
  totalSelfCareActivities: number;
  totalMindfulnessSessions: number;
  totalQuests: number;
  totalQuestCompletions: number;
  weeklyMoodCheckins: number;
  weeklyGratitudeEntries: number;
  weeklyVentEntries: number;
  weeklyActivities: number;
  currentStreak: number;
  longestStreak: number;
}

export const ProgressTracker: React.FC = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [weeklyGoals, setWeeklyGoals] = useState<WeeklyGoal[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    totalMoodCheckins: 0,
    totalGratitudeEntries: 0,
    totalVentEntries: 0,
    totalSelfCareActivities: 0,
    totalMindfulnessSessions: 0,
    totalQuests: 0,
    totalQuestCompletions: 0,
    weeklyMoodCheckins: 0,
    weeklyGratitudeEntries: 0,
    weeklyVentEntries: 0,
    weeklyActivities: 0,
    currentStreak: 0,
    longestStreak: 0
  });
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('week');
  const [loading, setLoading] = useState(true);
  
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchUserStats();
      fetchWeeklyGoals();
    }
  }, [user]);

  useEffect(() => {
    if (user && !loading) {
      generateAchievements();
    }
  }, [user, userStats, loading]);

  const fetchUserStats = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Get date ranges
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Fetch all user data in parallel
      const [
        moodData,
        gratitudeData,
        ventData,
        selfCareData,
        mindfulnessData,
        questsData,
        questCompletionsData
      ] = await Promise.all([
        supabase
          .from('mood_checkins')
          .select('created_at')
          .eq('user_id', user.id),
        supabase
          .from('gratitude_entries')
          .select('created_at')
          .eq('user_id', user.id),
        supabase
          .from('vent_entries')
          .select('created_at')
          .eq('user_id', user.id),
        supabase
          .from('self_care_activities')
          .select('created_at, completed')
          .eq('user_id', user.id)
          .eq('completed', true),
        supabase
          .from('mindfulness_sessions')
          .select('created_at')
          .eq('user_id', user.id),
        supabase
          .from('user_quests')
          .select('created_at')
          .eq('user_id', user.id)
          .eq('is_active', true),
        supabase
          .from('quest_completions')
          .select('completion_date')
          .eq('user_id', user.id)
      ]);

      // Process the data
      const moodCheckins = moodData.data || [];
      const gratitudeEntries = gratitudeData.data || [];
      const ventEntries = ventData.data || [];
      const selfCareActivities = selfCareData.data || [];
      const mindfulnessSessions = mindfulnessData.data || [];
      const quests = questsData.data || [];
      const questCompletions = questCompletionsData.data || [];

      // Calculate weekly stats
      const weeklyMoodCheckins = moodCheckins.filter(item => 
        new Date(item.created_at) >= weekAgo
      ).length;

      const weeklyGratitudeEntries = gratitudeEntries.filter(item => 
        new Date(item.created_at) >= weekAgo
      ).length;

      const weeklyVentEntries = ventEntries.filter(item => 
        new Date(item.created_at) >= weekAgo
      ).length;

      const weeklyActivities = weeklyMoodCheckins + weeklyGratitudeEntries + weeklyVentEntries;

      // Calculate streak
      const allActivities = [
        ...moodCheckins.map(item => ({ date: new Date(item.created_at), type: 'mood' })),
        ...gratitudeEntries.map(item => ({ date: new Date(item.created_at), type: 'gratitude' })),
        ...ventEntries.map(item => ({ date: new Date(item.created_at), type: 'vent' })),
        ...selfCareActivities.map(item => ({ date: new Date(item.created_at), type: 'selfcare' })),
        ...mindfulnessSessions.map(item => ({ date: new Date(item.created_at), type: 'mindfulness' }))
      ].sort((a, b) => b.date.getTime() - a.date.getTime());

      const currentStreak = calculateCurrentStreak(allActivities);
      const longestStreak = calculateLongestStreak(allActivities);

      setUserStats({
        totalMoodCheckins: moodCheckins.length,
        totalGratitudeEntries: gratitudeEntries.length,
        totalVentEntries: ventEntries.length,
        totalSelfCareActivities: selfCareActivities.length,
        totalMindfulnessSessions: mindfulnessSessions.length,
        totalQuests: quests.length,
        totalQuestCompletions: questCompletions.length,
        weeklyMoodCheckins,
        weeklyGratitudeEntries,
        weeklyVentEntries,
        weeklyActivities,
        currentStreak,
        longestStreak
      });

    } catch (error) {
      console.error('Error fetching user stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCurrentStreak = (activities: Array<{ date: Date; type: string }>) => {
    if (activities.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let streak = 0;
    let currentDate = new Date(today);
    
    // Group activities by date
    const activitiesByDate = new Map<string, boolean>();
    activities.forEach(activity => {
      const dateKey = activity.date.toDateString();
      activitiesByDate.set(dateKey, true);
    });

    // Check if there was activity today or yesterday (to account for different time zones)
    const todayKey = today.toDateString();
    const yesterdayKey = new Date(today.getTime() - 24 * 60 * 60 * 1000).toDateString();
    
    if (!activitiesByDate.has(todayKey) && !activitiesByDate.has(yesterdayKey)) {
      return 0;
    }

    // Start from yesterday if no activity today
    if (!activitiesByDate.has(todayKey)) {
      currentDate.setDate(currentDate.getDate() - 1);
    }

    // Count consecutive days with activity
    while (activitiesByDate.has(currentDate.toDateString())) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
  };

  const calculateLongestStreak = (activities: Array<{ date: Date; type: string }>) => {
    if (activities.length === 0) return 0;

    // Group activities by date
    const activitiesByDate = new Map<string, boolean>();
    activities.forEach(activity => {
      const dateKey = activity.date.toDateString();
      activitiesByDate.set(dateKey, true);
    });

    const dates = Array.from(activitiesByDate.keys())
      .map(dateStr => new Date(dateStr))
      .sort((a, b) => a.getTime() - b.getTime());

    let longestStreak = 0;
    let currentStreak = 1;

    for (let i = 1; i < dates.length; i++) {
      const prevDate = dates[i - 1];
      const currentDate = dates[i];
      const daysDiff = Math.floor((currentDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000));

      if (daysDiff === 1) {
        currentStreak++;
      } else {
        longestStreak = Math.max(longestStreak, currentStreak);
        currentStreak = 1;
      }
    }

    return Math.max(longestStreak, currentStreak);
  };

  const generateAchievements = () => {
    const baseAchievements = [
      {
        id: 'first_mood',
        title: 'First Check-in',
        description: 'Complete your first mood check-in',
        icon: '😊',
        category: 'mood',
        target: 1,
        progress: Math.min(userStats.totalMoodCheckins, 1)
      },
      {
        id: 'mood_streak_3',
        title: 'Mood Tracker',
        description: 'Check in with your mood 3 days in a row',
        icon: '📈',
        category: 'mood',
        target: 3,
        progress: Math.min(userStats.currentStreak, 3)
      },
      {
        id: 'mood_streak_7',
        title: 'Emotional Awareness',
        description: 'Track your mood for 7 consecutive days',
        icon: '🎯',
        category: 'mood',
        target: 7,
        progress: Math.min(userStats.currentStreak, 7)
      },
      {
        id: 'mood_10',
        title: 'Mood Master',
        description: 'Complete 10 mood check-ins',
        icon: '🌟',
        category: 'mood',
        target: 10,
        progress: userStats.totalMoodCheckins
      },
      {
        id: 'gratitude_first',
        title: 'Grateful Heart',
        description: 'Write your first gratitude entry',
        icon: '🙏',
        category: 'gratitude',
        target: 1,
        progress: Math.min(userStats.totalGratitudeEntries, 1)
      },
      {
        id: 'gratitude_10',
        title: 'Gratitude Guru',
        description: 'Write 10 gratitude entries',
        icon: '✨',
        category: 'gratitude',
        target: 10,
        progress: userStats.totalGratitudeEntries
      },
      {
        id: 'gratitude_25',
        title: 'Thankfulness Champion',
        description: 'Share 25 moments of gratitude',
        icon: '🏆',
        category: 'gratitude',
        target: 25,
        progress: userStats.totalGratitudeEntries
      },
      {
        id: 'selfcare_first',
        title: 'Self-Care Starter',
        description: 'Complete your first self-care activity',
        icon: '🌸',
        category: 'selfcare',
        target: 1,
        progress: Math.min(userStats.totalSelfCareActivities, 1)
      },
      {
        id: 'selfcare_10',
        title: 'Wellness Warrior',
        description: 'Complete 10 self-care activities',
        icon: '💪',
        category: 'selfcare',
        target: 10,
        progress: userStats.totalSelfCareActivities
      },
      {
        id: 'mindfulness_first',
        title: 'Mindful Beginner',
        description: 'Complete your first mindfulness session',
        icon: '🧘‍♀️',
        category: 'mindfulness',
        target: 1,
        progress: Math.min(userStats.totalMindfulnessSessions, 1)
      },
      {
        id: 'mindfulness_10',
        title: 'Zen Master',
        description: 'Complete 10 mindfulness sessions',
        icon: '☯️',
        category: 'mindfulness',
        target: 10,
        progress: userStats.totalMindfulnessSessions
      },
      {
        id: 'vent_first',
        title: 'Emotional Release',
        description: 'Use the vent space for the first time',
        icon: '💭',
        category: 'vent',
        target: 1,
        progress: Math.min(userStats.totalVentEntries, 1)
      },
      {
        id: 'quest_first',
        title: 'Quest Beginner',
        description: 'Complete your first personal quest',
        icon: '🎯',
        category: 'quests',
        target: 1,
        progress: Math.min(userStats.totalQuestCompletions, 1)
      },
      {
        id: 'quest_10',
        title: 'Goal Achiever',
        description: 'Complete 10 personal quests',
        icon: '🏅',
        category: 'quests',
        target: 10,
        progress: userStats.totalQuestCompletions
      },
      {
        id: 'streak_7',
        title: 'Weekly Warrior',
        description: 'Maintain a 7-day activity streak',
        icon: '🔥',
        category: 'activity',
        target: 7,
        progress: Math.min(userStats.currentStreak, 7)
      },
      {
        id: 'streak_30',
        title: 'Consistency Champion',
        description: 'Maintain a 30-day activity streak',
        icon: '👑',
        category: 'activity',
        target: 30,
        progress: Math.min(userStats.currentStreak, 30)
      },
      {
        id: 'weekly_active',
        title: 'This Week\'s Hero',
        description: 'Complete 5 activities this week',
        icon: '⭐',
        category: 'weekly',
        target: 5,
        progress: Math.min(userStats.weeklyActivities, 5)
      }
    ];

    const achievementsWithStatus = baseAchievements.map(achievement => ({
      ...achievement,
      unlocked: achievement.progress >= achievement.target
    }));

    setAchievements(achievementsWithStatus);
  };

  const fetchWeeklyGoals = async () => {
    if (!user) return;

    try {
      const weekStart = getWeekStart();
      const { data, error } = await supabase
        .from('weekly_goals')
        .select('*')
        .eq('user_id', user.id)
        .eq('week_start', weekStart.toISOString().split('T')[0]);

      if (error) throw error;
      setWeeklyGoals(data || []);
    } catch (error) {
      console.error('Error fetching weekly goals:', error);
    }
  };

  const getWeekStart = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek;
    return new Date(now.setDate(diff));
  };

  const getProgressData = () => {
    switch (selectedPeriod) {
      case 'week':
        return {
          moodCheckins: userStats.weeklyMoodCheckins,
          gratitudeEntries: userStats.weeklyGratitudeEntries,
          activities: userStats.weeklyActivities,
          period: 'This Week'
        };
      case 'month':
        return {
          moodCheckins: userStats.totalMoodCheckins,
          gratitudeEntries: userStats.totalGratitudeEntries,
          activities: userStats.totalMoodCheckins + userStats.totalGratitudeEntries + userStats.totalSelfCareActivities,
          period: 'This Month'
        };
      case 'all':
        return {
          moodCheckins: userStats.totalMoodCheckins,
          gratitudeEntries: userStats.totalGratitudeEntries,
          activities: userStats.totalMoodCheckins + userStats.totalGratitudeEntries + userStats.totalSelfCareActivities + userStats.totalVentEntries + userStats.totalMindfulnessSessions,
          period: 'All Time'
        };
      default:
        return {
          moodCheckins: userStats.weeklyMoodCheckins,
          gratitudeEntries: userStats.weeklyGratitudeEntries,
          activities: userStats.weeklyActivities,
          period: 'This Week'
        };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your progress...</p>
        </div>
      </div>
    );
  }

  const progressData = getProgressData();
  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const nextAchievements = achievements.filter(a => !a.unlocked && a.progress > 0).slice(0, 3);
  const upcomingAchievements = achievements.filter(a => !a.unlocked && a.progress === 0).slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50 border-purple-200 shadow-xl">
        <CardContent className="text-center py-12">
          <div className="text-5xl mb-6">📊</div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Progress Tracker
          </h1>
          <p className="text-xl text-gray-700 mb-8 max-w-3xl mx-auto">
            Celebrate your mental wellness journey! Track your progress, unlock achievements, and see how far you've come.
          </p>
        </CardContent>
      </Card>

      {/* Period Selector */}
      <div className="flex justify-center space-x-4">
        {(['week', 'month', 'all'] as const).map((period) => (
          <button
            key={period}
            onClick={() => setSelectedPeriod(period)}
            className={`px-6 py-3 rounded-full font-medium transition-all duration-200 ${
              selectedPeriod === period
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                : 'bg-white border border-purple-200 text-purple-600 hover:bg-purple-50'
            }`}
          >
            {period === 'week' ? 'This Week' : period === 'month' ? 'This Month' : 'All Time'}
          </button>
        ))}
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
          <CardContent className="text-center py-6">
            <div className="text-3xl mb-3">😊</div>
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
              {progressData.moodCheckins}
            </div>
            <div className="text-sm text-gray-600">Mood Check-ins</div>
            <div className="text-xs text-gray-500 mt-1">{progressData.period}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
          <CardContent className="text-center py-6">
            <div className="text-3xl mb-3">🙏</div>
            <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-1">
              {progressData.gratitudeEntries}
            </div>
            <div className="text-sm text-gray-600">Gratitude Entries</div>
            <div className="text-xs text-gray-500 mt-1">{progressData.period}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200">
          <CardContent className="text-center py-6">
            <div className="text-3xl mb-3">⚡</div>
            <div className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent mb-1">
              {progressData.activities}
            </div>
            <div className="text-sm text-gray-600">Total Activities</div>
            <div className="text-xs text-gray-500 mt-1">{progressData.period}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
          <CardContent className="text-center py-6">
            <div className="text-3xl mb-3">🔥</div>
            <div className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-1">
              {userStats.currentStreak}
            </div>
            <div className="text-sm text-gray-600">Current Streak</div>
            <div className="text-xs text-gray-500 mt-1">Days Active</div>
          </CardContent>
        </Card>
      </div>

      {/* Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Unlocked Achievements */}
        <Card className="bg-gradient-to-br from-white to-yellow-50/30">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award size={24} className="text-yellow-500" />
              <span>Achievements Unlocked ({unlockedAchievements.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {unlockedAchievements.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">🌟</div>
                  <p className="text-gray-600">Start your wellness journey to unlock achievements!</p>
                </div>
              ) : (
                unlockedAchievements.map((achievement) => (
                  <div key={achievement.id} className="flex items-center space-x-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">{achievement.title}</div>
                      <div className="text-sm text-gray-600">{achievement.description}</div>
                    </div>
                    <div className="text-yellow-600">
                      <Star size={20} fill="currentColor" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Next Achievements */}
        <Card className="bg-gradient-to-br from-white to-purple-50/30">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target size={24} className="text-purple-600" />
              <span>Next Achievements</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {nextAchievements.length === 0 && upcomingAchievements.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">🎯</div>
                  <p className="text-gray-600">All achievements unlocked! You're amazing!</p>
                </div>
              ) : (
                [...nextAchievements, ...upcomingAchievements].slice(0, 6).map((achievement) => (
                  <div key={achievement.id} className="p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="text-2xl">{achievement.icon}</div>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">{achievement.title}</div>
                        <div className="text-sm text-gray-600">{achievement.description}</div>
                      </div>
                    </div>
                    <div className="mt-2">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{achievement.progress}/{achievement.target}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min((achievement.progress / achievement.target) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <Card className="bg-gradient-to-br from-white to-gray-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp size={24} className="text-indigo-600" />
            <span>Detailed Statistics</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-indigo-600">{userStats.totalMoodCheckins}</div>
              <div className="text-sm text-gray-600">Total Mood Check-ins</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{userStats.totalGratitudeEntries}</div>
              <div className="text-sm text-gray-600">Total Gratitude Entries</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{userStats.totalSelfCareActivities}</div>
              <div className="text-sm text-gray-600">Self-Care Activities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{userStats.totalMindfulnessSessions}</div>
              <div className="text-sm text-gray-600">Mindfulness Sessions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{userStats.currentStreak}</div>
              <div className="text-sm text-gray-600">Current Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{userStats.longestStreak}</div>
              <div className="text-sm text-gray-600">Longest Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-teal-600">{userStats.totalQuests}</div>
              <div className="text-sm text-gray-600">Active Quests</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-pink-600">{userStats.totalQuestCompletions}</div>
              <div className="text-sm text-gray-600">Quests Completed</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Motivational Message */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardContent className="text-center py-8">
          <div className="text-4xl mb-4">
            {userStats.currentStreak >= 30 ? "👑" : 
             userStats.currentStreak >= 7 ? "🔥" : 
             userStats.currentStreak >= 3 ? "🌟" : "🌱"}
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {userStats.currentStreak >= 30 ? "You're a Wellness Champion!" : 
             userStats.currentStreak >= 7 ? "You're on fire!" : 
             userStats.currentStreak >= 3 ? "Great momentum!" : 
             "Every step counts!"}
          </h3>
          <p className="text-gray-600 max-w-2xl mx-auto">
            {userStats.currentStreak >= 30 ? "Your dedication to mental wellness is truly inspiring. You've built an incredible habit!" :
             userStats.currentStreak >= 7 ? "Your consistency is amazing. Mental wellness is becoming a natural part of your routine!" :
             userStats.currentStreak >= 3 ? "You're building a great routine. Keep it up and watch your wellness flourish!" :
             "You're taking important steps for your mental health. Every action matters and contributes to your wellbeing!"}
          </p>
          {userStats.currentStreak > 0 && (
            <div className="mt-4 text-sm text-gray-500">
              Keep your streak alive by checking in today! 💪
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};