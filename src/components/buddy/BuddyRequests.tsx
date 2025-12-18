import React, { useState, useEffect } from 'react';
import { Heart, ArrowLeft, CheckCircle, X } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface BuddyRequestsProps {
  buddyProfile: any;
  onConnectionCreated: (connection: any) => void;
  onInvitationAccepted: () => void;
  onBack: () => void;
}

export const BuddyRequests: React.FC<BuddyRequestsProps> = ({ 
  buddyProfile, 
  onConnectionCreated, 
  onInvitationAccepted,
  onBack 
}) => {
  const [incomingRequests, setIncomingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const { user } = useAuth();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (user) {
      fetchIncomingRequests();
    }
  }, [user]);

  const fetchIncomingRequests = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Get incoming match requests
      const { data: matchData, error: matchError } = await supabase
        .from('buddy_matches')
        .select('*')
        .eq('matched_user_id', user.id)
        .eq('match_status', 'sent');

      if (matchError) throw matchError;
      
      if (!matchData || matchData.length === 0) {
        setIncomingRequests([]);
        setLoading(false);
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
    } finally {
      setLoading(false);
    }
  };

  const respondToRequest = async (requestId: string, response: 'accepted' | 'declined') => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('buddy_matches')
        .update({ match_status: response })
        .eq('id', requestId);

      if (error) throw error;

      if (response === 'accepted') {
        // Create buddy connection
        const request = incomingRequests.find(r => r.id === requestId);
        if (request) {
          // Check if connection already exists
          const { data: existingConnection, error: checkError } = await supabase
            .from('buddy_connections')
            .select('*')
            .or(`and(user1_id.eq.${request.user_id},user2_id.eq.${user.id}),and(user1_id.eq.${user.id},user2_id.eq.${request.user_id})`)
            .single();

          if (checkError && checkError.code !== 'PGRST116') {
            // PGRST116 is "not found" error, which is expected if no connection exists
            throw checkError;
          }

          let connection;
          if (existingConnection) {
            // Connection already exists, use it
            connection = existingConnection;
          } else {
            // Create new connection
            const { data: newConnection, error: connectionError } = await supabase
              .from('buddy_connections')
              .insert({
                user1_id: request.user_id,
                user2_id: user.id,
                connection_name: `${request.profile.display_name} & ${buddyProfile.display_name}`,
                status: 'active'
              })
              .select()
              .single();

            if (connectionError) throw connectionError;
            connection = newConnection;
          }

          onConnectionCreated(connection);
          onInvitationAccepted();
        }
      }

      // Remove from incoming requests
      setIncomingRequests(prev => prev.filter(r => r.id !== requestId));
      
    } catch (error) {
      console.error('Error responding to request:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your buddy requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 shadow-lg" id="buddy-requests">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-center justify-center text-base sm:text-xl">
            <span className="text-xl sm:text-2xl">💌</span>
            <span>Buddy Invitations</span>
          </CardTitle>
          <p className="text-center text-green-700 text-xs sm:text-sm">
            {incomingRequests.length > 0 
              ? `${incomingRequests.length} ${incomingRequests.length === 1 ? 'person wants' : 'people want'} to be your wellness buddy!` 
              : 'No pending buddy invitations at the moment.'}
          </p>
        </CardHeader>
        <CardContent>
          {incomingRequests.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">📭</div>
              <p className="text-gray-600">No invitations yet. When someone invites you to be their wellness buddy, they'll appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {incomingRequests.map((request) => (
                <Card key={request.id} className="bg-white/80 backdrop-blur-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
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
                        className="flex-1 bg-green-600 hover:bg-green-700 flex items-center justify-center space-x-1 shadow-sm"
                      >
                        <CheckCircle size={16} />
                        <span>Accept</span>
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => respondToRequest(request.id, 'declined')}
                        className="flex-1 flex items-center justify-center space-x-1 shadow-sm"
                      >
                        <X size={16} />
                        <span>Decline</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Back Button */}
      <div className="flex justify-start">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex items-center space-x-2"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </Button>
      </div>
    </div>
  );
};