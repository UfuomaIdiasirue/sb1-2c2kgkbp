import React, { useState, useEffect } from 'react';
import { Users, MessageCircle, Target, Heart } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { BuddyChat } from './BuddyChat';
import { BuddyGoals } from './BuddyGoals';
import { BuddyActivities } from './BuddyActivities';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface BuddyConnection {
  id: string;
  user1_id: string;
  user2_id: string;
  connection_name: string;
  status: string;
  started_at: string;
}

interface BuddyDashboardProps {
  connection: BuddyConnection;
  buddyProfile: any;
}

export const BuddyDashboard: React.FC<BuddyDashboardProps> = ({ connection, buddyProfile }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [buddyInfo, setBuddyInfo] = useState<any>(null);
  const [sharedGoals, setSharedGoals] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [pendingInvitations, setPendingInvitations] = useState<number>(0);

  const { user } = useAuth();

  // Determine buddy ID correctly for both directions of the connection
  const buddyId = connection.user1_id === user?.id ? connection.user2_id : connection.user1_id;

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (user && connection) {
      fetchDashboardData();
      checkPendingInvitations();
    }
  }, [user, connection]);

  const fetchDashboardData = async () => {
    if (!user || !connection) return;

    try {
      setLoading(true);

      // Fetch buddy profile using the correct buddy ID
      const { data: buddyData, error: buddyError } = await supabase
        .from('wellness_buddy_profiles')
        .select('*')
        .eq('user_id', buddyId)
        .single();

      if (buddyError && buddyError.code !== 'PGRST116') {
        console.warn('Could not fetch buddy profile:', buddyError);
      }
      setBuddyInfo(buddyData);

      // Fetch shared goals
      const { data: goalsData, error: goalsError } = await supabase
        .from('shared_wellness_goals')
        .select('*')
        .eq('connection_id', connection.id)
        .order('created_at', { ascending: false });

      if (goalsError && goalsError.code !== 'PGRST116') {
        console.warn('Could not fetch goals:', goalsError);
      }
      setSharedGoals(goalsData || []);

      // Fetch recent activities
      const { data: activitiesData, error: activitiesError } = await supabase
        .from('buddy_activities')
        .select('*')
        .eq('connection_id', connection.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (activitiesError && activitiesError.code !== 'PGRST116') {
        console.warn('Could not fetch activities:', activitiesError);
      }
      setRecentActivities(activitiesData || []);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkPendingInvitations = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('buddy_matches')
        .select('id')
        .eq('matched_user_id', user.id)
        .eq('match_status', 'sent');

      if (error) throw error;
      setPendingInvitations(data?.length || 0);
    } catch (error) {
      console.error('Error checking pending invitations:', error);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Users },
    { id: 'chat', label: 'Chat', icon: MessageCircle },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'activities', label: 'Activities', icon: Heart }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your buddy dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Header - Responsive */}
      <Card className="bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50 border-purple-200 shadow-lg">
        <CardContent className="py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="flex -space-x-2">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold border-2 border-white text-sm sm:text-base">
                  {buddyProfile?.display_name?.charAt(0) || 'Y'}
                </div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold border-2 border-white text-sm sm:text-base">
                  {buddyInfo?.display_name?.charAt(0) || 'B'}
                </div>
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent">
                  {connection.connection_name}
                </h2>
                <p className="text-sm sm:text-base text-purple-600">
                  Wellness journey together since {new Date(connection.started_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            
            {/* Mobile Quick Chat Button */}
            {isMobile && (
              <div className="flex justify-center w-full">
                <Button
                  onClick={() => setActiveTab('chat')}
                  className="w-full sm:w-auto"
                >
                  <MessageCircle size={16} className="mr-2" />
                  Open Chat
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation - Responsive */}
      <div className="flex space-x-1 bg-white rounded-lg p-1 shadow-md border border-purple-100 overflow-x-auto">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center space-x-1 sm:space-x-2 py-2 sm:py-3 px-2 sm:px-4 rounded-md transition-all duration-200 whitespace-nowrap min-w-0 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-purple-50'
              }`}
            >
              <IconComponent size={isMobile ? 14 : 16} />
              <span className="font-medium text-xs sm:text-sm">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content - Responsive */}
      <div className="min-h-[500px]">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Quick Stats */}
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                <Card className="text-center bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                  <CardContent className="py-3 sm:py-4">
                    <div className="text-xl sm:text-2xl font-bold text-green-600">{sharedGoals.length}</div>
                    <div className="text-xs sm:text-sm text-gray-600">Shared Goals</div>
                  </CardContent>
                </Card>
                <Card className="text-center bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
                  <CardContent className="py-3 sm:py-4">
                    <div className="text-xl sm:text-2xl font-bold text-blue-600">{recentActivities.length}</div>
                    <div className="text-xs sm:text-sm text-gray-600">Recent Activities</div>
                  </CardContent>
                </Card>
                <Card className="text-center bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-200 col-span-2 sm:col-span-1">
                  <CardContent className="py-3 sm:py-4">
                    <div className="text-xl sm:text-2xl font-bold text-orange-600">
                      {Math.floor((Date.now() - new Date(connection.started_at).getTime()) / (1000 * 60 * 60 * 24))}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600">Days Together</div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activities Preview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-base sm:text-xl">
                    <Heart className="text-red-600" size={isMobile ? 16 : 20} />
                    <span>Recent Activities</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {recentActivities.length === 0 ? (
                    <div className="text-center py-6 sm:py-8">
                      <div className="text-3xl sm:text-4xl mb-3">🌟</div>
                      <p className="text-gray-600 mb-4 text-sm sm:text-base">No activities shared yet</p>
                      <Button onClick={() => setActiveTab('activities')} size={isMobile ? 'sm' : 'md'}>
                        Share Your First Activity
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentActivities.slice(0, 3).map((activity) => (
                        <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                          <div className="text-base sm:text-lg">🎯</div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 text-sm sm:text-base truncate">{activity.activity_title}</h4>
                            <p className="text-xs sm:text-sm text-gray-600 truncate">{activity.activity_description}</p>
                          </div>
                          <div className="text-xs text-gray-500 whitespace-nowrap">
                            {new Date(activity.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Buddy Info */}
            <div className="space-y-4 sm:space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-xl">Your Wellness Buddy</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center mb-4">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg sm:text-xl mx-auto mb-3">
                      {buddyInfo?.display_name?.charAt(0) || 'B'}
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{buddyInfo?.display_name || 'Your Buddy'}</h3>
                    <p className="text-xs sm:text-sm text-gray-600">{buddyInfo?.experience_level || 'beginner'} level</p>
                  </div>
                  
                  <div className="space-y-3">
                    {buddyInfo?.wellness_goals && buddyInfo.wellness_goals.length > 0 && (
                      <div>
                        <h4 className="text-xs sm:text-sm font-medium text-gray-700 mb-1">Wellness Goals</h4>
                        <div className="flex flex-wrap gap-1">
                          {buddyInfo.wellness_goals.slice(0, 3).map((goal: string, index: number) => (
                            <span key={index} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                              {goal}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {buddyInfo?.looking_for && (
                      <div>
                        <h4 className="text-xs sm:text-sm font-medium text-gray-700 mb-1">Looking For</h4>
                        <p className="text-xs sm:text-sm text-gray-600">{buddyInfo.looking_for}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-xl">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 sm:space-y-3">
                    <Button
                      variant="outline"
                      className="w-full justify-start text-sm"
                      onClick={() => setActiveTab('chat')}
                    >
                      <MessageCircle size={14} className="mr-2" />
                      Send Message
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-sm"
                      onClick={() => setActiveTab('goals')}
                    >
                      <Target size={14} className="mr-2" />
                      Add Shared Goal
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-sm"
                      onClick={() => setActiveTab('activities')}
                    >
                      <Heart size={14} className="mr-2" />
                      Share Activity
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="h-[500px] sm:h-[600px] md:h-[700px]">
            <BuddyChat connection={connection} />
          </div>
        )}

        {activeTab === 'goals' && (
          <BuddyGoals 
            connection={connection} 
            goals={sharedGoals}
            onGoalsUpdate={setSharedGoals}
          />
        )}

        {activeTab === 'activities' && (
          <BuddyActivities 
            connection={connection}
            activities={recentActivities}
            onActivitiesUpdate={setRecentActivities}
          />
        )}
      </div>
    </div>
  );
};