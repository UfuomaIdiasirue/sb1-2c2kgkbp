import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Calendar, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { useUserData } from '../../hooks/useUserData';
import { soundManager } from '../../utils/soundManager';

const moodOptions = [
  { emoji: '😄', label: 'Excellent', value: 5, color: 'bg-gradient-to-br from-green-100 to-emerald-100 border-green-300 shadow-sm' },
  { emoji: '😊', label: 'Good', value: 4, color: 'bg-gradient-to-br from-blue-100 to-purple-100 border-blue-300 shadow-sm' },
  { emoji: '😐', label: 'Okay', value: 3, color: 'bg-gradient-to-br from-yellow-100 to-orange-100 border-yellow-300 shadow-sm' },
  { emoji: '😔', label: 'Not Great', value: 2, color: 'bg-gradient-to-br from-orange-100 to-red-100 border-orange-300 shadow-sm' },
  { emoji: '😢', label: 'Difficult', value: 1, color: 'bg-gradient-to-br from-red-100 to-pink-100 border-red-300 shadow-sm' },
];

export const MoodTracker: React.FC = () => {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { user } = useAuth();
  const { moodCheckins, addMoodCheckin } = useUserData();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMood !== null && user) {
      setLoading(true);
      
      // Play calming sound during mood submission
      // soundManager.play('meditation', { volume: 0.4 });
      
      try {
        const selectedMoodData = moodOptions.find(m => m.value === selectedMood);
        
        const { data, error } = await supabase
          .from('mood_checkins')
          .insert({
            user_id: user.id,
            mood_emoji: selectedMoodData?.emoji || '😐',
            note: note.trim()
          })
          .select()
          .single();

        if (error) throw error;
        
        addMoodCheckin(data);
        setIsSubmitted(true);
        
        // Play success sound
        // setTimeout(() => soundManager.play('success', { volume: 0.3 }), 500);
        
        setTimeout(() => {
          setIsSubmitted(false);
          setSelectedMood(null);
          setNote('');
        }, 2000);
      } catch (error) {
        console.error('Error saving mood:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  if (isSubmitted) {
    return (
      <div className="text-center py-12 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border border-purple-200">
        <div className="text-6xl mb-4">✨</div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-2">Thank you for checking in!</h2>
        <p className="text-purple-600">Your mood has been recorded. Keep nurturing your wellbeing! 🌸</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="text-purple-600" size={24} />
            <span>How are you feeling right now?</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mood Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Select your current mood:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {moodOptions.map((mood) => (
                  <button
                    key={mood.value}
                    type="button"
                    onClick={() => setSelectedMood(mood.value)}
                    className={`
                      p-4 rounded-lg border-2 text-center transition-all duration-200 hover:scale-105
                      ${selectedMood === mood.value ? mood.color : 'border-gray-200 hover:border-gray-300'}
                    `}
                  >
                    <div className="text-3xl mb-2">{mood.emoji}</div>
                    <div className="text-sm font-medium text-gray-700">{mood.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Note */}
            <div>
              <label htmlFor="mood-note" className="block text-sm font-medium text-gray-700 mb-2">
                Want to add a note? (Optional)
              </label>
              <textarea
                id="mood-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What's contributing to your mood today?"
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none bg-purple-50/30"
                rows={3}
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-center">
              <Button
                type="submit"
                disabled={selectedMood === null || loading}
                size="lg"
                className="px-8 flex items-center space-x-2"
              >
                {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                <span>{loading ? 'Saving...' : 'Record My Mood'}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Mood History */}
      <Card className="bg-gradient-to-br from-white to-purple-50/30">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>📊</span>
            <span>Your Recent Moods</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {moodCheckins.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No mood check-ins yet. Start tracking your mood above!</p>
          ) : (
            <div className="space-y-3">
              {moodCheckins.slice(0, 5).map((checkin) => (
                <div key={checkin.id} className="flex items-center justify-between py-3 border-b border-purple-100 last:border-b-0">
                  <div>
                    <span className="text-sm text-gray-600">
                      {new Date(checkin.created_at).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    {checkin.note && (
                      <p className="text-sm text-gray-700 mt-1">"{checkin.note}"</p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{checkin.mood_emoji}</span>
                  </div>
                </div>
              ))}
              {moodCheckins.length > 5 && (
                <p className="text-center text-sm text-gray-500 pt-2">
                  And {moodCheckins.length - 5} more entries...
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};