import React, { useState, useEffect } from 'react';
import { Search, Heart, MessageCircle, Target, Clock, Star, Users, ArrowLeft, CheckCircle, Brain } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface BuddyProfile {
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

interface BuddyMatch {
  id: string;
  user_id: string;
  matched_user_id: string;
  compatibility_score: number;
  match_reasoning: string;
  shared_goals: string[];
  shared_activities: string[];
  match_status: string;
  created_at: string;
}

interface BuddyExploreProps {
  buddyProfile: BuddyProfile;
  onConnectionCreated: (connection: any) => void;
  onInvitationAccepted: () => void;
  onBack: () => void;
}

export const BuddyExplore: React.FC<BuddyExploreProps> = ({ 
  buddyProfile, 
  onConnectionCreated, 
  onInvitationAccepted,
  onBack 
}) => {
  const [matches, setMatches] = useState<(BuddyMatch & { profile: BuddyProfile })[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<BuddyProfile | null>(null);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [sendingRequest, setSendingRequest] = useState<string | null>(null);
  const [pendingRequests, setPendingRequests] = useState<string[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGoal, setFilterGoal] = useState<string>('');

  const { user } = useAuth();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (user) {
      fetchMoreMatches();
    }
  }, [user]);

  const fetchMoreMatches = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Get all active buddy profiles
      const { data: allProfiles, error: profilesError } = await supabase
        .from('wellness_buddy_profiles')
        .select('*') 
        .eq('is_active', true)
        .neq('user_id', user.id);

      if (profilesError) throw profilesError;

      // Get existing connections to exclude
      const { data: existingConnections, error: connectionsError } = await supabase
        .from('buddy_connections')
        .select('user1_id, user2_id')
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
        .eq('status', 'active');

      if (connectionsError) throw connectionsError;

      // Create a set of user IDs that are already connected
      const connectedUserIds = new Set<string>();
      existingConnections?.forEach(conn => {
        if (conn.user1_id === user.id) {
          connectedUserIds.add(conn.user2_id);
        } else {
          connectedUserIds.add(conn.user1_id);
        }
      });

      // Filter out profiles that are already connected
      const availableProfiles = allProfiles.filter(profile => 
        !connectedUserIds.has(profile.user_id)
      );

      // Calculate compatibility scores for all profiles
      const scoredMatches = availableProfiles.map((profile: BuddyProfile) => {
        const score = calculateCompatibilityScore(buddyProfile, profile);
        const reasoning = generateMatchReasoning(buddyProfile, profile, score);
        const sharedGoals = buddyProfile.wellness_goals.filter(goal => 
          profile.wellness_goals.includes(goal)
        );
        const sharedActivities = buddyProfile.preferred_activities.filter(activity => 
          profile.preferred_activities.includes(activity)
        );
        
        return {
          profile,
          score,
          reasoning,
          sharedGoals,
          sharedActivities
        };
      });

      // Sort by compatibility score
      const topMatches = scoredMatches
        .sort((a, b) => b.score - a.score);

      // Save matches to database
      const matchInserts = topMatches.map(match => ({
        user_id: user.id,
        matched_user_id: match.profile.user_id,
        compatibility_score: match.score,
        match_reasoning: match.reasoning,
        shared_goals: match.sharedGoals,
        shared_activities: match.sharedActivities,
        match_status: 'pending'
      }));

      const { data: savedMatches, error: matchError } = await supabase
        .from('buddy_matches')
        .upsert(matchInserts, { onConflict: 'user_id,matched_user_id' })
        .select('*');

      if (matchError) throw matchError;

      // Combine matches with profiles
      const matchesWithProfiles = savedMatches.map(match => ({
        ...match,
        profile: topMatches.find(tm => tm.profile.user_id === match.matched_user_id)?.profile!
      }));

      setMatches(matchesWithProfiles);
      
      // Get pending requests
      const { data: pendingData, error: pendingError } = await supabase
        .from('buddy_matches')
        .select('matched_user_id')
        .eq('user_id', user.id)
        .eq('match_status', 'sent');
        
      if (!pendingError && pendingData) {
        setPendingRequests(pendingData.map(item => item.matched_user_id));
      }
      
    } catch (error) {
      console.error('Error generating matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCompatibilityScore = (profile1: BuddyProfile, profile2: BuddyProfile): number => {
    let score = 0;

    // Wellness goals overlap (40% weight)
    const goalOverlap = profile1.wellness_goals.filter(goal => 
      profile2.wellness_goals.includes(goal)
    ).length;
    const maxGoals = Math.max(profile1.wellness_goals.length, profile2.wellness_goals.length);
    if (maxGoals > 0) {
      score += (goalOverlap / maxGoals) * 40;
    }

    // Activity preferences overlap (30% weight)
    const activityOverlap = profile1.preferred_activities.filter(activity => 
      profile2.preferred_activities.includes(activity)
    ).length;
    const maxActivities = Math.max(profile1.preferred_activities.length, profile2.preferred_activities.length);
    if (maxActivities > 0) {
      score += (activityOverlap / maxActivities) * 30;
    }

    // Experience level compatibility (15% weight)
    const experienceLevels = ['beginner', 'intermediate', 'advanced'];
    const level1 = experienceLevels.indexOf(profile1.experience_level);
    const level2 = experienceLevels.indexOf(profile2.experience_level);
    const levelDiff = Math.abs(level1 - level2);
    score += (1 - levelDiff / 2) * 15;

    // Looking for compatibility (15% weight)
    if (profile1.looking_for === profile2.looking_for) {
      score += 15;
    } else if (
      (profile1.looking_for === 'accountability partner' && profile2.looking_for === 'motivation buddy') ||
      (profile1.looking_for === 'motivation buddy' && profile2.looking_for === 'accountability partner')
    ) {
      score += 10;
    }

    return Math.round(Math.max(score, 60)); // Minimum 60% compatibility
  };

  const generateMatchReasoning = (profile1: BuddyProfile, profile2: BuddyProfile, score: number): string => {
    const sharedGoals = profile1.wellness_goals.filter(goal => 
      profile2.wellness_goals.includes(goal)
    );
    const sharedActivities = profile1.preferred_activities.filter(activity => 
      profile2.preferred_activities.includes(activity)
    );

    let reasoning = `${score}% compatibility match. `;

    if (sharedGoals.length > 0) {
      reasoning += `You both share ${sharedGoals.length} wellness goal${sharedGoals.length > 1 ? 's' : ''}: ${sharedGoals.slice(0, 2).join(', ')}${sharedGoals.length > 2 ? '...' : ''}. `;
    }

    if (sharedActivities.length > 0) {
      reasoning += `You're both interested in ${sharedActivities.slice(0, 2).join(' and ')}. `;
    }

    if (profile1.experience_level === profile2.experience_level) {
      reasoning += `You're both at the ${profile1.experience_level} level in your wellness journey. `;
    }

    if (profile1.looking_for === profile2.looking_for) {
      reasoning += `You're both looking for the same type of support. `;
    }

    return reasoning.trim();
  };

  const sendBuddyRequest = async (matchedProfile: BuddyProfile) => {
    if (!user) return;

    setSendingRequest(matchedProfile.user_id);
    try {
      // Update match status to 'sent'
      const { error: requestError } = await supabase
        .from('buddy_matches')
        .update({ match_status: 'sent' })
        .eq('user_id', user.id)
        .eq('matched_user_id', matchedProfile.user_id);

      if (requestError) throw requestError;

      setPendingRequests(prev => [...prev, matchedProfile.user_id]);
      alert('Buddy request sent! They will be notified and can accept or decline your request.');

    } catch (error) {
      console.error('Error sending buddy request:', error);
      alert('Error sending buddy request. Please try again.');
    } finally {
      setSendingRequest(null);
    }
  };

  const filteredMatches = matches.filter(match => {
    // Apply search filter
    const nameMatch = match.profile.display_name.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Apply goal filter
    const goalMatch = !filterGoal || match.profile.wellness_goals.some(goal => 
      goal.toLowerCase().includes(filterGoal.toLowerCase())
    );
    
    return nameMatch && goalMatch;
  });

  // Extract all unique goals from matches for filtering
  const allGoals = Array.from(new Set(
    matches.flatMap(match => match.profile.wellness_goals)
  )).sort();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Finding more wellness buddy matches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 px-4 sm:px-0">
      {/* Header - Responsive */}
      <Card className="bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50 border-purple-200 shadow-lg" id="buddy-explore">
        <CardContent className="py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-3 sm:space-y-0">
            <div className="flex-1">
              <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-1 sm:mb-2">
                Explore More Wellness Buddies
              </h2>
              <p className="text-sm sm:text-base text-purple-600">
                Connect with additional buddies to expand your wellness network!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-lg shadow-md border border-purple-100">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterGoal}
          onChange={(e) => setFilterGoal(e.target.value)}
          className="border border-purple-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          aria-label="Filter by wellness goal"
        >
          <option value="">All Wellness Goals</option>
          {allGoals.map((goal, index) => (
            <option key={index} value={goal}>{goal}</option>
          ))}
        </select>
      </div>

      {/* Matches Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        {filteredMatches.length > 0 ? (
          filteredMatches.map((match) => (
            <Card key={match.id} className="bg-gradient-to-br from-white to-purple-50/30 hover:shadow-xl transition-all duration-300 border-purple-100 hover:border-purple-200">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base shadow-md">
                      {match.profile.display_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{match.profile.display_name}</h3>
                      <p className="text-xs text-gray-600">{match.profile.age_range} • {match.profile.experience_level}</p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                      {match.compatibility_score}%
                    </div>
                    <div className="text-xs text-gray-600">Match</div>
                  </div>
                </div>

                <div className="mb-3 sm:mb-4">
                  <p className="text-xs sm:text-sm text-gray-700 mb-2 sm:mb-3">{match.match_reasoning}</p>
                  
                  {/* Shared Goals */}
                  {match.shared_goals.length > 0 && (
                    <div className="mb-2 sm:mb-3">
                      <h4 className="text-xs font-medium text-gray-700 mb-1">Shared Goals:</h4>
                      <div className="flex flex-wrap gap-1">
                        {match.shared_goals.slice(0, 3).map((goal, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                            {goal}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Looking For */}
                  <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600">
                    <Target size={12} className="sm:w-3 sm:h-3" />
                    <span>Looking for: {match.profile.looking_for}</span>
                  </div>
                </div>

                <div className="flex space-x-2 sm:space-x-3">
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`View ${match.profile.display_name}'s profile`}
                    onClick={() => {
                      setSelectedMatch(match.profile);
                      setShowMatchModal(true);
                    }}
                    className="flex-1 text-xs sm:text-sm"
                  >
                    View Profile
                  </Button>
                  {pendingRequests.includes(match.profile.user_id) ? (
                    <div className="flex-1 flex items-center justify-center space-x-1 text-xs sm:text-sm text-gray-600 bg-gray-100 rounded px-2 sm:px-3 py-1 sm:py-2">
                      <Clock size={12} className="sm:w-3 sm:h-3" />
                      <span>Pending</span>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => sendBuddyRequest(match.profile)}
                      aria-label={`Connect with ${match.profile.display_name}`}
                      disabled={sendingRequest === match.profile.user_id}
                      className="flex-1 flex items-center justify-center space-x-1 text-xs sm:text-sm"
                    >
                      {sendingRequest === match.profile.user_id ? (
                        <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <Heart size={12} className="sm:w-3 sm:h-3" />
                          <span>Connect</span>
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full">
            <Card className="text-center py-8 sm:py-12">
              <CardContent>
                <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">🔍</div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No matches found</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4">
                  {searchQuery || filterGoal 
                    ? "Try adjusting your search filters to find more matches."
                    : "We couldn't find any additional wellness buddies for you right now. Check back later!"}
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <div className="flex justify-start">
        <Button
          variant="outline"
          aria-label="Go back to dashboard"
          onClick={onBack}
          className="flex items-center space-x-2"
        >
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </Button>
      </div>

      {/* Match Profile Modal - Responsive */}
      <Modal
        isOpen={showMatchModal}
        onClose={() => setShowMatchModal(false)}
        title={selectedMatch?.display_name || ''}
        size="lg"
      >
        {selectedMatch && (
          <div className="space-y-4 sm:space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl sm:text-2xl mx-auto mb-3 sm:mb-4">
                {selectedMatch.display_name.charAt(0).toUpperCase()}
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{selectedMatch.display_name}</h3>
              <p className="text-sm text-gray-600">{selectedMatch.age_range} • {selectedMatch.experience_level}</p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">Wellness Goals</h4>
              <div className="flex flex-wrap gap-2">
                {selectedMatch.wellness_goals.map((goal, index) => (
                  <span key={index} className="px-3 py-1 bg-purple-100 text-purple-700 text-xs sm:text-sm rounded-full">
                    {goal}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">Preferred Activities</h4>
              <div className="flex flex-wrap gap-2">
                {selectedMatch.preferred_activities.map((activity, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-700 text-xs sm:text-sm rounded-full">
                    {activity}
                  </span>
                ))}
              </div>
            </div>

            {selectedMatch.bio && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">About</h4>
                <p className="text-gray-700 text-sm sm:text-base">{selectedMatch.bio}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
              <div>
                <span className="font-medium text-gray-700">Availability:</span>
                <p className="text-gray-600">{selectedMatch.availability}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Looking for:</span>
                <p className="text-gray-600">{selectedMatch.looking_for}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-2 sm:pt-4">
              <Button variant="outline" onClick={() => setShowMatchModal(false)} className="w-full sm:w-auto">
                Close
              </Button>
              {!pendingRequests.includes(selectedMatch.user_id) && (
                <Button 
                  onClick={() => {
                    sendBuddyRequest(selectedMatch);
                    setShowMatchModal(false);
                  }}
                  className="w-full sm:w-auto"
                >
                  Connect as Wellness Buddies
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};