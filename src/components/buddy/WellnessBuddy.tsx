import { useState, useEffect, lazy, Suspense } from 'react';
import { Users, Heart, Brain, Search } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

// Lazy load components to reduce initial bundle size
const BuddyProfile = lazy(() => import('./BuddyProfile').then(module => ({ default: module.BuddyProfile })));
const BuddyMatching = lazy(() => import('./BuddyMatching').then(module => ({ default: module.BuddyMatching })));
const BuddyDashboard = lazy(() => import('./BuddyDashboard').then(module => ({ default: module.BuddyDashboard })));
const BuddyExplore = lazy(() => import('./BuddyExplore').then(module => ({ default: module.BuddyExplore })));
const BuddyRequests = lazy(() => import('./BuddyRequests').then(module => ({ default: module.BuddyRequests })));

import { supabase, supabaseConfig } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface WellnessBuddyProfile {
  id: string;
  user_id: string;
  display_name: string;
  age_range: string;
  location: string;
  wellness_goals: string[];
  preferred_activities: string[];
  experience_level: string;
  availability: string;
  looking_for: string;
  personality_traits: string[];
  bio: string;
  is_active: boolean;
  created_at: string;
}

interface BuddyConnection {
  id: string;
  user1_id: string;
  user2_id: string;
  connection_name: string;
  status: string;
  started_at: string;
}

export const WellnessBuddy: React.FC = () => {
  const [currentView, setCurrentView] = useState<'intro' | 'profile' | 'matching' | 'dashboard' | 'requests' | 'explore'>('intro');
  const [buddyProfile, setBuddyProfile] = useState<WellnessBuddyProfile | null>(null);
  const [activeConnection, setActiveConnection] = useState<BuddyConnection | null>(null);
  const [allConnections, setAllConnections] = useState<BuddyConnection[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<number>(0);
  const [incomingRequests, setIncomingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    if (user) {
      checkExistingData(); 
      checkPendingInvitations();
      fetchIncomingRequests();
    }
  }, [user]);

  const fetchIncomingRequests = async () => {
    if (!user || !supabaseConfig.isConfigured) return;
    
    try {
      // Get incoming match requests
      const { data: matchData, error: matchError } = await supabase
        .from('buddy_matches')
        .select('*')
        .eq('matched_user_id', user.id)
        .eq('match_status', 'sent');

      if (matchError) throw matchError;
      
      if (!matchData || matchData.length === 0) {
        setIncomingRequests([]);
        return;
      }

      // Get the profiles for each match
      const userIds = matchData.map(match => match.user_id);
      const { data: profileData, error: profileError } = await supabase
        .from('wellness_buddy_profiles')
        .select('*')
        .in('user_id', userIds);

      if (profileError) throw profileError;

      // Combine match data with profile data
      const processedIncoming = matchData.map(match => {
        const profile = profileData?.find(p => p.user_id === match.user_id);
        return {
          ...match,
          profile: profile || null
        };
      }).filter(item => item.profile !== null);
      
      setIncomingRequests(processedIncoming);
    } catch (error) {
      console.error('Error fetching incoming requests:', error);
      setIncomingRequests([]);
    }
  };

  const checkPendingInvitations = async () => {
    if (!user) return;

    if (!supabaseConfig.isConfigured) {
      console.error('Supabase configuration missing. Please check your environment variables.');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('buddy_matches')
        .select('id')
        .eq('matched_user_id', user.id)
        .eq('match_status', 'sent');

      if (error) throw error;
      setPendingInvitations(data?.length || 0);
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        console.error('Network error: Unable to connect to Supabase. Please check your internet connection and Supabase configuration.');
      } else {
        console.error('Error checking pending invitations:', error);
      }
      setPendingInvitations(0);
    }
  };

  const checkExistingData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Check for existing buddy profile
      const { data: profileData, error: profileError } = await supabase
        .from('wellness_buddy_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (profileData && !profileError) {
        setBuddyProfile(profileData);

        // Check for active connections - improved query to handle both directions
        const { data: connectionData, error: connectionError } = await supabase
          .from('buddy_connections')
          .select('*')
          .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
          .eq('status', 'active')
          .order('started_at', { ascending: false });

        if (connectionData && connectionData.length > 0 && !connectionError) {
          // Store all connections and set the first one as active
          setAllConnections(connectionData);
          setActiveConnection(connectionData[0]);
          setCurrentView('dashboard');
        } else {
          setAllConnections([]);
          setCurrentView('matching');
        }
      } else {
        setCurrentView('intro');
      }
    } catch (error) {
      console.error('Error checking existing data:', error);
      setCurrentView('intro');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileCreated = (profile: WellnessBuddyProfile) => {
    setBuddyProfile(profile);
    checkPendingInvitations();
    fetchIncomingRequests();
    setCurrentView('matching');
  };

  const handleConnectionCreated = (connection: BuddyConnection) => {
    setActiveConnection(connection);
    setCurrentView('dashboard');
    // Refresh data to ensure both users see the connection
    setTimeout(() => {
      checkExistingData();
      checkPendingInvitations();
      fetchIncomingRequests();
    }, 1000);
  };

  const handleInvitationAccepted = () => {
    checkPendingInvitations();
    fetchIncomingRequests();
    checkExistingData(); 
  };

  const respondToRequest = async (requestId: string, response: 'accepted' | 'declined') => {
    if (!user) return;

    try {
      // Update the original match status
      const { error } = await supabase
        .from('buddy_matches')
        .update({ match_status: response })
        .eq('id', requestId);

      if (error) throw error;

      if (response === 'accepted') {
        // Create buddy connection
        const request = incomingRequests.find(r => r.id === requestId);
        if (request && request.profile) {
          // Check if connection already exists
          const { data: existingConnection, error: checkError } = await supabase
            .from('buddy_connections')
            .select('*')
            .or(`and(user1_id.eq.${request.user_id},user2_id.eq.${user.id}),and(user1_id.eq.${user.id},user2_id.eq.${request.user_id})`)
            .single();

          if (checkError && checkError.code !== 'PGRST116') {
            throw checkError;
          }

          let connection;
          if (existingConnection) {
            connection = existingConnection;
          } else {
            // Create new connection
            const { data: newConnection, error: connectionError } = await supabase
              .from('buddy_connections')
              .insert({
                user1_id: request.user_id,
                user2_id: user.id,
                connection_name: `${request.profile.display_name} & ${buddyProfile?.display_name || 'You'}`,
                status: 'active'
              })
              .select()
              .single();

            if (connectionError) throw connectionError;
            connection = newConnection;
          }

          // Create reciprocal match entry for proper bidirectional access
          const { error: reciprocalError } = await supabase
            .from('buddy_matches')
            .upsert({
              user_id: user.id,
              matched_user_id: request.user_id,
              compatibility_score: request.compatibility_score,
              match_reasoning: request.match_reasoning,
              shared_goals: request.shared_goals,
              shared_activities: request.shared_activities,
              match_status: 'accepted'
            }, { onConflict: 'user_id,matched_user_id' });

          if (reciprocalError) {
            console.warn('Could not create reciprocal match:', reciprocalError);
          }

          setActiveConnection(connection);
          setCurrentView('dashboard');
        }
      }

      // Remove from incoming requests
      setIncomingRequests(prev => prev.filter(r => r.id !== requestId));
      fetchIncomingRequests();
      checkPendingInvitations();
      
    } catch (error) {
      console.error('Error responding to request:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your wellness buddy journey...</p>
        </div>
      </div>
    );
  }

  if (currentView === 'intro') {
    return (
      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 px-4 sm:px-0">
        {/* Hero Section - Responsive */}
        <Card className="bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50 border-purple-200 shadow-xl" id="buddy-intro">
          <CardContent className="text-center py-8 sm:py-12">
            <div className="text-4xl sm:text-6xl mb-4 sm:mb-6">🤝</div>
            <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-3 sm:mb-4">
              Find Your Perfect Wellness Buddy
            </h1>
            <p className="text-base sm:text-xl text-gray-700 mb-6 sm:mb-8 max-w-3xl mx-auto leading-relaxed">
              Connect with like-minded individuals who share your wellness goals. 
              Our AI matches you based on compatibility, shared interests, and wellness objectives.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                onClick={() => setCurrentView('profile')}
                size={isMobile ? 'md' : 'lg'}
                className="px-6 sm:px-8 flex items-center space-x-2"
              >
                <Users size={isMobile ? 16 : 20} />
                <span>Start Your Buddy Journey</span>
              </Button>
              
              {pendingInvitations > 0 && (
                <Button 
                  onClick={() => setCurrentView('requests')}
                  variant="secondary"
                  size={isMobile ? 'md' : 'lg'} 
                  className="px-6 sm:px-8 flex items-center space-x-2"
                >
                  <span className="relative">
                    <Heart size={isMobile ? 16 : 20} />
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                      {pendingInvitations}
                    </span>
                  </span>
                  <span>View Buddy Requests</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      
        {/* Connection Requests Section */}
        {incomingRequests.length > 0 && (
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 shadow-lg mt-6" id="buddy-requests">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-center justify-center">
                <span className="text-2xl">💌</span>
                <span>Wellness Buddy Invitations</span>
              </CardTitle>
              <p className="text-center text-green-700">
                {incomingRequests.length} {incomingRequests.length === 1 ? 'person wants' : 'people want'} to be your wellness buddy!
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {incomingRequests.map((request) => (
                  <Card key={request.id} className="bg-white/80 backdrop-blur-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold">
                          {request.profile?.display_name?.charAt(0).toUpperCase() || 'B'}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{request.profile?.display_name || 'Buddy'}</h4>
                          <p className="text-xs text-gray-600">{request.profile?.experience_level || 'beginner'} • {request.compatibility_score}% match</p>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-700 mb-3">{request.match_reasoning || 'This person would like to connect with you as a wellness buddy.'}</p>
                      
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => respondToRequest(request.id, 'accepted')}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                          Accept
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => respondToRequest(request.id, 'declined')}
                          className="flex-1"
                        >
                          Decline
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      
        {/* Pending Invitations Notification */}
        {pendingInvitations > 0 && incomingRequests.length === 0 && (
          <div className="bg-green-100 border border-green-300 rounded-lg p-4 mt-4 text-center">
            <p className="text-green-800 font-medium flex items-center justify-center flex-wrap gap-2">
              You have {pendingInvitations} pending buddy invitation{pendingInvitations > 1 ? 's' : ''}!
              <Button onClick={() => setCurrentView('requests')} variant="outline" size="sm">
                View Invitations
              </Button>
            </p>
          </div>
        )}

        {/* Features - Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <Card className="bg-gradient-to-br from-white to-purple-50/30 hover:shadow-lg transition-all duration-300">
            <CardContent className="text-center py-6 sm:py-8">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <Brain size={isMobile ? 24 : 32} className="text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">AI-Powered Matching</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Our advanced AI analyzes your wellness goals, preferences, and personality to find perfect matches.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-white to-blue-50/30 hover:shadow-lg transition-all duration-300">
            <CardContent className="text-center py-6 sm:py-8">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <Search size={isMobile ? 24 : 32} className="text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">Smart Compatibility</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Get detailed compatibility scores and see exactly why you're a great match with potential buddies.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-white to-indigo-50/30 hover:shadow-lg transition-all duration-300 sm:col-span-2 lg:col-span-1">
            <CardContent className="text-center py-6 sm:py-8">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <Heart size={isMobile ? 24 : 32} className="text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">Shared Wellness Journey</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Chat in real-time, set shared goals, and support each other through your wellness journey.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (currentView === 'requests') {
    return (
      <Suspense fallback={<div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>}>
        <BuddyRequests
          buddyProfile={buddyProfile!}
          onConnectionCreated={handleConnectionCreated}
          onInvitationAccepted={handleInvitationAccepted}
          onBack={() => setCurrentView(activeConnection ? 'dashboard' : 'intro')}
        />
      </Suspense>
    );
  }

  if (currentView === 'profile') {
    return (
      <Suspense fallback={<div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>}>
        <BuddyProfile 
          onProfileCreated={handleProfileCreated}
          onBack={() => setCurrentView('intro')}
        />
      </Suspense>
    );
  }

  if (currentView === 'matching') {
    return (
      <Suspense fallback={<div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>}>
        <BuddyMatching 
          buddyProfile={buddyProfile!}
          onConnectionCreated={handleConnectionCreated}
          onInvitationAccepted={handleInvitationAccepted}
          onBack={() => setCurrentView(buddyProfile ? 'profile' : 'intro')}
        />
      </Suspense>
    );
  }

  if (currentView === 'dashboard') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent">
              Your Wellness Buddy Dashboard
            </h2>
            <p className="text-gray-600">Manage your connections and wellness journey together</p>
          </div>
          <div className="flex gap-2">
            {pendingInvitations > 0 && (
              <Button
                onClick={() => setCurrentView('requests')}
                variant="secondary"
                className="flex items-center space-x-2"
              >
                <span className="relative">
                  <Heart size={16} />
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {pendingInvitations}
                  </span>
                </span>
                <span>View Invitations</span>
              </Button>
            )}
            <Button
              onClick={() => setCurrentView('explore')}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <Search size={16} />
              <span>Explore More Buddies</span>
            </Button>
          </div>
        </div>

        {/* Show all connections */}
        {allConnections.length > 1 && (
          <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
            <CardHeader>
              <CardTitle className="text-lg">Your Wellness Buddies ({allConnections.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {allConnections.map((conn) => (
                  <Button
                    key={conn.id}
                    variant={conn.id === activeConnection?.id ? 'default' : 'outline'}
                    onClick={() => setActiveConnection(conn)}
                    className="w-full justify-start text-left"
                  >
                    <Users size={16} className="mr-2" />
                    <span className="truncate">{conn.connection_name}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <BuddyDashboard
          connection={activeConnection!}
          buddyProfile={buddyProfile!}
        />
      </div>
    );
  }

  if (currentView === 'explore') {
    return (
      <Suspense fallback={<div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>}>
        <BuddyExplore
          buddyProfile={buddyProfile!}
          onConnectionCreated={handleConnectionCreated}
          onInvitationAccepted={handleInvitationAccepted}
          onBack={() => setCurrentView('dashboard')}
        />
      </Suspense>
    );
  }

  return null;
};