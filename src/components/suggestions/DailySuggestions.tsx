import React, { useState, useEffect } from 'react';
import { Lightbulb, Clock, Star, Bookmark, CheckCircle, TrendingUp, Heart, Brain, Users, Zap } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { soundManager } from '../../utils/soundManager';

interface Suggestion {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty_level: string;
  estimated_time_minutes: number;
  benefits: string[];
  instructions: string;
  is_active: boolean;
  created_at: string;
}

interface UserInteraction {
  id: string;
  user_id: string;
  suggestion_id: string;
  is_saved: boolean;
  is_completed: boolean;
  rating: number | null;
  feedback: string;
  created_at: string;
}

export const DailySuggestions: React.FC = () => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [userInteractions, setUserInteractions] = useState<UserInteraction[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState<Suggestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [dailySuggestions, setDailySuggestions] = useState<Suggestion[]>([]);

  const { user } = useAuth();

  useEffect(() => {
    fetchAllSuggestions();
    if (user) {
      fetchUserInteractions();
    }
  }, [user]);

  useEffect(() => {
    if (suggestions.length > 0) {
      generateDailySuggestions();
    }
  }, [suggestions]);

  const fetchAllSuggestions = async () => {
    try {
      const { data, error } = await supabase
        .from('daily_suggestions')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSuggestions(data || []);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserInteractions = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_suggestion_interactions')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      setUserInteractions(data || []);
    } catch (error) {
      console.error('Error fetching user interactions:', error);
    }
  };

  const generateDailySuggestions = () => {
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
    
    // Use day of year as seed for consistent daily suggestions
    const shuffled = [...suggestions].sort((a, b) => {
      const aHash = (dayOfYear + a.id.charCodeAt(0)) % 1000;
      const bHash = (dayOfYear + b.id.charCodeAt(0)) % 1000;
      return aHash - bHash;
    });

    setDailySuggestions(shuffled.slice(0, 5));
  };

  const getUserInteraction = (suggestionId: string) => {
    return userInteractions.find(interaction => interaction.suggestion_id === suggestionId);
  };

  const saveSuggestion = async (suggestionId: string) => {
    if (!user) return;

    // soundManager.play('notification', { volume: 0.3 });

    try {
      const existingInteraction = getUserInteraction(suggestionId);
      
      if (existingInteraction) {
        const { error } = await supabase
          .from('user_suggestion_interactions')
          .update({ is_saved: !existingInteraction.is_saved })
          .eq('id', existingInteraction.id);

        if (error) throw error;

        setUserInteractions(prev => 
          prev.map(interaction => 
            interaction.id === existingInteraction.id 
              ? { ...interaction, is_saved: !interaction.is_saved }
              : interaction
          )
        );
      } else {
        const { data, error } = await supabase
          .from('user_suggestion_interactions')
          .insert({
            user_id: user.id,
            suggestion_id: suggestionId,
            is_saved: true
          })
          .select()
          .single();

        if (error) throw error;
        setUserInteractions(prev => [...prev, data]);
      }
    } catch (error) {
      console.error('Error saving suggestion:', error);
    }
  };

  const completeSuggestion = async (suggestionId: string) => {
    if (!user) return;

    // soundManager.play('success', { volume: 0.4 });

    try {
      const existingInteraction = getUserInteraction(suggestionId);
      
      if (existingInteraction) {
        const { error } = await supabase
          .from('user_suggestion_interactions')
          .update({ is_completed: true })
          .eq('id', existingInteraction.id);

        if (error) throw error;

        setUserInteractions(prev => 
          prev.map(interaction => 
            interaction.id === existingInteraction.id 
              ? { ...interaction, is_completed: true }
              : interaction
          )
        );
      } else {
        const { data, error } = await supabase
          .from('user_suggestion_interactions')
          .insert({
            user_id: user.id,
            suggestion_id: suggestionId,
            is_completed: true
          })
          .select()
          .single();

        if (error) throw error;
        setUserInteractions(prev => [...prev, data]);
      }
    } catch (error) {
      console.error('Error completing suggestion:', error);
    }
  };

  const submitRating = async () => {
    if (!user || !selectedSuggestion || rating === 0) return;

    try {
      const existingInteraction = getUserInteraction(selectedSuggestion.id);
      
      if (existingInteraction) {
        const { error } = await supabase
          .from('user_suggestion_interactions')
          .update({ rating, feedback })
          .eq('id', existingInteraction.id);

        if (error) throw error;

        setUserInteractions(prev => 
          prev.map(interaction => 
            interaction.id === existingInteraction.id 
              ? { ...interaction, rating, feedback }
              : interaction
          )
        );
      } else {
        const { data, error } = await supabase
          .from('user_suggestion_interactions')
          .insert({
            user_id: user.id,
            suggestion_id: selectedSuggestion.id,
            rating,
            feedback
          })
          .select()
          .single();

        if (error) throw error;
        setUserInteractions(prev => [...prev, data]);
      }

      setShowModal(false);
      setRating(0);
      setFeedback('');
      // soundManager.play('success', { volume: 0.3 });
    } catch (error) {
      console.error('Error submitting rating:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'mental': return Brain;
      case 'physical': return Zap;
      case 'emotional': return Heart;
      case 'social': return Users;
      default: return Lightbulb;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'mental': return 'bg-purple-100 text-purple-600';
      case 'physical': return 'bg-blue-100 text-blue-600';
      case 'emotional': return 'bg-pink-100 text-pink-600';
      case 'social': return 'bg-green-100 text-green-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case 'easy': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'hard': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredSuggestions = suggestions.filter(suggestion => {
    if (filter === 'all') return true;
    if (filter === 'daily') return dailySuggestions.some(ds => ds.id === suggestion.id);
    if (filter === 'saved') return getUserInteraction(suggestion.id)?.is_saved;
    if (filter === 'completed') return getUserInteraction(suggestion.id)?.is_completed;
    return suggestion.category === filter;
  });

  const categories = ['all', 'daily', 'mental', 'physical', 'emotional', 'social', 'creative', 'productivity', 'saved', 'completed'];

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your personalized suggestions...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50 border-purple-200 shadow-lg">
        <CardContent className="text-center py-8">
          <div className="text-4xl mb-4">💡</div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-4">
            Your Daily Wellness Suggestions
          </h2>
          <p className="text-purple-600 text-lg max-w-2xl mx-auto">
            Personalized recommendations based on your wellness journey and activities. 
            Small steps lead to big transformations! 🌟
          </p>
        </CardContent>
      </Card>

      {/* Today's Daily Suggestions */}
      {dailySuggestions.length > 0 && filter === 'all' && (
        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-center justify-center">
              <span className="text-2xl">🌅</span>
              <span>Today's Featured Suggestions</span>
            </CardTitle>
            <p className="text-center text-orange-700">Fresh suggestions selected just for today!</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dailySuggestions.map((suggestion) => {
                const interaction = getUserInteraction(suggestion.id);
                const CategoryIcon = getCategoryIcon(suggestion.category);
                
                return (
                  <Card key={suggestion.id} className="bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all duration-300">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className={`w-8 h-8 ${getCategoryColor(suggestion.category)} rounded-lg flex items-center justify-center`}>
                          <CategoryIcon size={16} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 text-sm">{suggestion.title}</h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(suggestion.difficulty_level)}`}>
                              {suggestion.difficulty_level}
                            </span>
                            <div className="flex items-center text-xs text-gray-500">
                              <Clock size={10} className="mr-1" />
                              {suggestion.estimated_time_minutes}m
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-3">{suggestion.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedSuggestion(suggestion);
                            setShowModal(true);
                          }}
                          className="flex items-center space-x-1"
                        >
                          <span>Try It</span>
                        </Button>
                        
                        {!interaction?.is_completed ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => completeSuggestion(suggestion.id)}
                            className="flex items-center space-x-1"
                          >
                            <CheckCircle size={12} />
                            <span>Done</span>
                          </Button>
                        ) : (
                          <div className="flex items-center space-x-1 text-green-600 text-xs">
                            <CheckCircle size={12} />
                            <span>Completed</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 justify-center">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setFilter(category)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              filter === category
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                : 'bg-white border border-purple-200 text-purple-600 hover:bg-purple-50'
            }`}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </button>
        ))}
      </div>

      {/* Suggestions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredSuggestions.map((suggestion) => {
          const interaction = getUserInteraction(suggestion.id);
          const CategoryIcon = getCategoryIcon(suggestion.category);
          
          return (
            <Card key={suggestion.id} className="bg-gradient-to-br from-white to-purple-50/30 hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 ${getCategoryColor(suggestion.category)} rounded-lg flex items-center justify-center`}>
                      <CategoryIcon size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{suggestion.title}</h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(suggestion.difficulty_level)}`}>
                          {suggestion.difficulty_level}
                        </span>
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock size={12} className="mr-1" />
                          {suggestion.estimated_time_minutes} min
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {interaction?.is_completed && (
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle size={14} className="text-green-600" />
                      </div>
                    )}
                    <button
                      onClick={() => saveSuggestion(suggestion.id)}
                      className={`p-2 rounded-lg transition-colors duration-200 ${
                        interaction?.is_saved
                          ? 'bg-purple-100 text-purple-600'
                          : 'bg-gray-100 text-gray-400 hover:bg-purple-100 hover:text-purple-600'
                      }`}
                    >
                      <Bookmark size={16} />
                    </button>
                  </div>
                </div>

                <p className="text-gray-600 mb-4">{suggestion.description}</p>

                {/* Benefits */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Benefits:</h4>
                  <div className="flex flex-wrap gap-1">
                    {suggestion.benefits.slice(0, 3).map((benefit, index) => (
                      <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedSuggestion(suggestion);
                      setShowModal(true);
                    }}
                  >
                    View Details
                  </Button>
                  
                  {!interaction?.is_completed ? (
                    <Button
                      size="sm"
                      onClick={() => completeSuggestion(suggestion.id)}
                      className="flex items-center space-x-1"
                    >
                      <CheckCircle size={14} />
                      <span>Complete</span>
                    </Button>
                  ) : (
                    <div className="flex items-center space-x-1 text-green-600 text-sm font-medium">
                      <CheckCircle size={14} />
                      <span>Completed!</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredSuggestions.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No suggestions found</h3>
            <p className="text-gray-600">Try adjusting your filter or check back later for new suggestions!</p>
          </CardContent>
        </Card>
      )}

      {/* Suggestion Detail Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={selectedSuggestion?.title || ''}
        size="lg"
      >
        {selectedSuggestion && (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 ${getCategoryColor(selectedSuggestion.category)} rounded-lg flex items-center justify-center`}>
                {React.createElement(getCategoryIcon(selectedSuggestion.category), { size: 24 })}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">{selectedSuggestion.title}</h3>
                <div className="flex items-center space-x-3 mt-1">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(selectedSuggestion.difficulty_level)}`}>
                    {selectedSuggestion.difficulty_level}
                  </span>
                  <div className="flex items-center text-sm text-gray-500">
                    <Clock size={14} className="mr-1" />
                    {selectedSuggestion.estimated_time_minutes} minutes
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
              <p className="text-gray-600">{selectedSuggestion.description}</p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Instructions</h4>
              <p className="text-gray-600 leading-relaxed">{selectedSuggestion.instructions}</p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Benefits</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {selectedSuggestion.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rating Section */}
            <div className="border-t pt-4">
              <h4 className="font-semibold text-gray-900 mb-3">Rate this suggestion</h4>
              <div className="flex items-center space-x-2 mb-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`p-1 transition-colors duration-200 ${
                      star <= rating ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-400'
                    }`}
                  >
                    <Star size={20} fill={star <= rating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
              
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share your experience with this suggestion (optional)"
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                rows={3}
              />
              
              <div className="flex justify-end space-x-3 mt-4">
                <Button variant="outline" onClick={() => setShowModal(false)}>
                  Close
                </Button>
                <Button onClick={submitRating} disabled={rating === 0}>
                  Submit Rating
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};