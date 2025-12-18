import React, { useState } from 'react';
import { MessageCircle, Send, Lock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { useUserData } from '../../hooks/useUserData';
import { soundManager } from '../../utils/soundManager';

export const VentSpace: React.FC = () => {
  const [ventText, setVentText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { user } = useAuth();
  const { ventEntries, addVentEntry } = useUserData();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ventText.trim() && user) {
      setLoading(true);
      
      // Play calming ocean sounds for venting
      // soundManager.play('ocean', { volume: 0.15 });
      
      try {
        const { data, error } = await supabase
          .from('vent_entries')
          .insert({
            user_id: user.id,
            message: ventText.trim(),
            is_anonymous: isAnonymous
          })
          .select()
          .single();

        if (error) throw error;
        
        addVentEntry(data);
        setIsSubmitted(true);
        
        // Stop ocean sound and play gentle success
        // setTimeout(() => {
        //   soundManager.stop('ocean');
        //   soundManager.play('success', { volume: 0.25 });
        // }, 1000);
        
        setTimeout(() => {
          setIsSubmitted(false);
          setVentText('');
        }, 3000);
      } catch (error) {
        console.error('Error saving vent:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  if (isSubmitted) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🌱</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your thoughts have been released</h2>
        <p className="text-gray-600 max-w-md mx-auto">
          Sometimes we just need to let it all out. You're brave for sharing, and this is a safe space for your feelings.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Safe Space Notice */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-purple-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-start space-x-3">
          <Lock className="text-purple-600 mt-1" size={20} />
          <div>
            <h3 className="font-medium text-purple-900">This is your safe space 🌸</h3>
            <p className="text-sm text-purple-700 mt-1">
              Share whatever is on your mind. This space is judgment-free and secure. Your thoughts will be posted anonymously.
            </p>
          </div>
        </div>
      </div>

      {/* Vent Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageCircle className="text-purple-600" size={24} />
            <span>Let it all out</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <textarea
                value={ventText}
                onChange={(e) => setVentText(e.target.value)}
                placeholder="What's weighing on your mind? Write freely - no one will judge you here..."
                className="w-full p-4 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none bg-purple-50/20"
                rows={8}
                maxLength={1000}
              />
              <div className="text-right text-sm text-gray-500 mt-1">
                {ventText.length}/1000 characters
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="anonymous"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 text-purple-600 border-purple-300 rounded focus:ring-purple-500"
              />
              <label htmlFor="anonymous" className="text-sm text-gray-700">
                Post anonymously (recommended)
              </label>
            </div>

            <div className="flex justify-center">
              <Button
                type="submit"
                disabled={!ventText.trim() || loading}
                className="flex items-center space-x-2 px-8"
              >
                {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                <Send size={16} />
                <span>{loading ? 'Saving...' : 'Release These Thoughts'}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Your Previous Vents */}
      {ventEntries.length > 0 && (
        <Card className="bg-gradient-to-br from-white to-purple-50/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>📝</span>
              <span>Your Previous Vents</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {ventEntries.slice(0, 3).map((entry) => (
                <div key={entry.id} className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-100">
                  <p className="text-gray-700 mb-2">"{entry.message}"</p>
                  <div className="text-xs text-gray-500">
                    {new Date(entry.created_at).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              ))}
              {ventEntries.length > 3 && (
                <p className="text-center text-sm text-gray-500">
                  And {ventEntries.length - 3} more entries...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Community Support */}
      <Card className="bg-gradient-to-br from-white to-purple-50/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>💜</span>
            <span>You're Not Alone</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <p className="text-gray-700 mb-4">
              Remember that sharing your feelings is a sign of strength, not weakness. 
              Every emotion you experience is valid, and taking time to process them is an important part of your wellness journey.
            </p>
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-100">
              <p className="text-sm text-purple-700">
                💡 <strong>Tip:</strong> After venting, try doing a self-care activity or writing something you're grateful for. 
                It can help shift your perspective and mood.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};