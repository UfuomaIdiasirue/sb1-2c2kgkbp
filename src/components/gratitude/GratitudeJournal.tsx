import React, { useState } from 'react';
import { BookOpen, Plus, Heart, Share2, Globe, Lock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { useUserData } from '../../hooks/useUserData';
import { soundManager } from '../../utils/soundManager';

export const GratitudeJournal: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [gratitudeText, setGratitudeText] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const { gratitudeEntries, addGratitudeEntry } = useUserData();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (gratitudeText.trim() && user) {
      setLoading(true);
      
      // Play gentle wind chimes for gratitude
      // soundManager.play('wind', { volume: 0.4 });
      
      try {
        const { data, error } = await supabase
          .from('gratitude_entries')
          .insert({
            user_id: user.id,
            entry: gratitudeText.trim()
          })
          .select()
          .single();

        if (error) throw error;
        
        addGratitudeEntry(data);
        setGratitudeText('');
        setIsModalOpen(false);
        
        // Play success notification
        // setTimeout(() => soundManager.play('notification', { volume: 0.3 }), 300);
      } catch (error) {
        console.error('Error saving gratitude entry:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const shareGratitudeEntry = async () => {
    if (!user || !selectedEntry) return;

    try {
      const { data, error } = await supabase
        .from('shared_gratitude')
        .insert({
          user_id: user.id,
          gratitude_entry_id: selectedEntry.id,
          share_message: shareMessage,
          is_public: isPublic
        })
        .select()
        .single();

      if (error) throw error;

      // Create shareable link
     // const shareUrl = `${window.location.origin}/shared-gratitude/${data.id}`;
      
      try {
       await navigator.clipboard.writeText(`"${selectedEntry.entry}" - Shared from Bestieconnect`);
        alert('Gratitude link copied to clipboard! Share this link with others to show your gratitude.');
      } catch (copyError) {
        console.log('Copy failed:', copyError);
      }

      setShowShareModal(false);
      setSelectedEntry(null);
      setShareMessage('');
      setIsPublic(false);
     // soundManager.play('success', { volume: 0.3 });
    } catch (error) {
      console.error('Error sharing gratitude entry:', error);
    }
  };

  const gratitudePrompts = [
    "What made you smile today?",
    "Who are you thankful for and why?",
    "What's something you accomplished recently?",
    "What's a simple pleasure you enjoyed today?",
    "What challenge helped you grow?",
    "What's something beautiful you noticed today?"
  ];

  const randomPrompt = gratitudePrompts[Math.floor(Math.random() * gratitudePrompts.length)];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50 border-purple-200 shadow-lg">
        <CardContent className="text-center py-6">
          <div className="text-3xl mb-3">🌸</div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-2">Gratitude Journal</h2>
          <p className="text-purple-600 mb-4">
            Focusing on gratitude can shift your perspective and nurture inner peace
          </p>
          <Button onClick={() => setIsModalOpen(true)} className="flex items-center space-x-2">
            <Plus size={16} />
            <span>Add Gratitude Entry</span>
          </Button>
        </CardContent>
      </Card>

      {/* Today's Prompt */}
      <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <CardContent className="py-4">
          <div className="flex items-start space-x-3">
            <div className="text-purple-600 mt-1">💭</div>
            <div>
              <h3 className="font-medium bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-1">Today's Reflection</h3>
              <p className="text-purple-700">{randomPrompt}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gratitude Entries */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent flex items-center space-x-2">
          <span>✨</span>
          <span>Your Gratitude Entries</span>
        </h3>
        {gratitudeEntries.length === 0 ? (
          <Card className="bg-gradient-to-br from-white to-purple-50/30">
            <CardContent className="text-center py-8">
              <div className="text-4xl mb-3">🌱</div>
              <p className="text-gray-600">No gratitude entries yet. Start your gratitude practice above!</p>
            </CardContent>
          </Card>
        ) : (
          gratitudeEntries.map((entry) => (
            <Card key={entry.id} hover className="bg-gradient-to-br from-white to-purple-50/30">
              <CardContent className="py-4">
                <div className="flex items-start space-x-3">
                  <Heart className="text-purple-500 mt-1 flex-shrink-0" size={16} />
                  <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-gray-700 mb-2">{entry.entry}</p>
                    <button
                      onClick={() => {
                        setSelectedEntry(entry);
                        setShowShareModal(true);
                      }}
                      className="p-1 text-gray-400 hover:text-purple-600 transition-colors"
                      title="Share this gratitude"
                    >
                      <Share2 size={14} />
                    </button>
                  </div>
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
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add Entry Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Gratitude Entry"
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="gratitude" className="block text-sm font-medium text-gray-700 mb-2">
              What are you grateful for today?
            </label>
            <textarea
              id="gratitude"
              value={gratitudeText}
              onChange={(e) => setGratitudeText(e.target.value)}
              placeholder="I'm grateful for..."
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none bg-purple-50/30"
              rows={4}
              required
            />
          </div>
          
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-3 rounded-lg border border-purple-100">
            <p className="text-sm text-purple-700">
              <strong>Tip:</strong> Be specific and focus on the details. Instead of "my family," try "the way my partner listened to me today" or "my child's laugh during dinner."
            </p>
          </div>
          
          <div className="flex justify-end space-x-3">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!gratitudeText.trim() || loading}>
              {loading ? 'Saving...' : 'Save Entry'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Share Gratitude Modal */}
      <Modal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        title="Share Your Gratitude"
        size="md"
      >
        <div className="space-y-6">
          <div className="text-center">
            <div className="text-3xl mb-3">🌟</div>
            <p className="text-gray-600">
              Share your gratitude to inspire others and spread positivity!
            </p>
          </div>

          {selectedEntry && (
            <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
              <p className="text-purple-700 italic">"{selectedEntry.entry}"</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add a message (optional)
            </label>
            <textarea
              value={shareMessage}
              onChange={(e) => setShareMessage(e.target.value)}
              placeholder="Add a personal message to share with your gratitude..."
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="isPublic"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="w-4 h-4 text-purple-600 border-purple-300 rounded focus:ring-purple-500"
            />
            <label htmlFor="isPublic" className="flex items-center space-x-2 text-sm text-gray-700">
              {isPublic ? <Globe size={16} className="text-green-600" /> : <Lock size={16} className="text-gray-500" />}
              <span>Make this public for others to see</span>
            </label>
          </div>

          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setShowShareModal(false)}>
              Cancel
            </Button>
            <Button onClick={shareGratitudeEntry}>
              Share Gratitude
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};