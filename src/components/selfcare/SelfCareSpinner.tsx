import React, { useState } from 'react';
import { Shuffle, Clock, User, Brain, Heart, Users } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { useUserData } from '../../hooks/useUserData';
import { soundManager } from '../../utils/soundManager';

const selfCareIdeas = [
  // Physical
  { id: 1, title: "Take a 10-minute walk", description: "Fresh air and movement can reset your energy", category: "physical", duration: "10 min", icon: "🚶‍♀️" },
  { id: 2, title: "Do some stretching", description: "Release tension and improve circulation", category: "physical", duration: "15 min", icon: "🧘‍♀️" },
  { id: 3, title: "Drink a glass of water", description: "Stay hydrated for better mood and energy", category: "physical", duration: "2 min", icon: "💧" },
  
  // Mental
  { id: 4, title: "Practice deep breathing", description: "4-7-8 breathing to calm your nervous system", category: "mental", duration: "5 min", icon: "🌬️" },
  { id: 5, title: "Write three things you learned today", description: "Reflect on growth and progress", category: "mental", duration: "10 min", icon: "📝" },
  { id: 6, title: "Listen to your favorite song", description: "Music can instantly shift your mood", category: "mental", duration: "5 min", icon: "🎵" },
  
  // Emotional
  { id: 7, title: "Call someone you care about", description: "Connection is powerful medicine", category: "emotional", duration: "15 min", icon: "📞" },
  { id: 8, title: "Write in a journal", description: "Process your thoughts and emotions", category: "emotional", duration: "15 min", icon: "📔" },
  { id: 9, title: "Practice self-compassion", description: "Speak to yourself like you would a good friend", category: "emotional", duration: "5 min", icon: "💝" },
  
  // Social
  { id: 10, title: "Send a kind message", description: "Spread positivity and strengthen connections", category: "social", duration: "5 min", icon: "💌" },
  { id: 11, title: "Share something you're grateful for", description: "Post or tell someone what you appreciate", category: "social", duration: "5 min", icon: "🙏" },
  { id: 12, title: "Plan time with a friend", description: "Schedule something to look forward to", category: "social", duration: "10 min", icon: "👥" }
];

const categoryConfig = {
  physical: { icon: User, color: 'bg-blue-100 text-blue-600', label: 'Physical' },
  mental: { icon: Brain, color: 'bg-purple-100 text-purple-600', label: 'Mental' },
  emotional: { icon: Heart, color: 'bg-red-100 text-red-600', label: 'Emotional' },
  social: { icon: Users, color: 'bg-green-100 text-green-600', label: 'Social' }
};

export const SelfCareSpinner: React.FC = () => {
  const [currentIdea, setCurrentIdea] = useState<typeof selfCareIdeas[0] | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  
  const { user } = useAuth();
  const { selfCareActivities, addSelfCareActivity } = useUserData();

  const completedIdeas = selfCareActivities.filter(a => a.completed).map(a => a.activity_description);

  const spinForIdea = () => {
    setIsSpinning(true);
    
    // Play wind chimes during spinning
    // soundManager.play('wind', { volume: 0.2 });
    
    // Simulate spinning animation
    setTimeout(() => {
      const randomIdea = selfCareIdeas[Math.floor(Math.random() * selfCareIdeas.length)];
      setCurrentIdea(randomIdea);
      setIsSpinning(false);
      // soundManager.stop('wind');
      // soundManager.play('notification', { volume: 0.3 });
    }, 1500);
  };

  const markAsCompleted = async (idea: typeof selfCareIdeas[0]) => {
    if (!user) return;
    
    // soundManager.play('success', { volume: 0.3 });
    
    try {
      const { data, error } = await supabase
        .from('self_care_activities')
        .insert({
          user_id: user.id,
          activity_type: idea.category,
          activity_description: idea.title,
          completed: true
        })
        .select()
        .single();

      if (error) throw error;
      
      addSelfCareActivity(data);
    } catch (error) {
      console.error('Error saving self-care activity:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    const config = categoryConfig[category as keyof typeof categoryConfig];
    const IconComponent = config.icon;
    return <IconComponent size={16} className={config.color.split(' ')[1]} />;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Spinner Card */}
      <Card className="text-center bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 border-purple-200 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-center space-x-2">
            <div className="text-2xl">🌸</div>
            <span>Self-Care Idea Spinner</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="py-6">
          <div className="mb-6">
            <Button
              onClick={spinForIdea}
              disabled={isSpinning}
              size="lg"
              className={`px-8 ${isSpinning ? 'animate-spin' : ''}`}
            >
              {isSpinning ? <Shuffle size={20} /> : 'Spin for Self-Care Idea'}
            </Button>
          </div>

          {currentIdea && !isSpinning && (
            <div className="bg-gradient-to-br from-white to-purple-50/50 rounded-lg p-6 border-2 border-purple-200 animate-fade-in shadow-md">
              <div className="text-4xl mb-3">{currentIdea.icon}</div>
              <h3 className="text-xl font-semibold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-2">{currentIdea.title}</h3>
              <p className="text-purple-600 mb-4">{currentIdea.description}</p>
              
              <div className="flex items-center justify-center space-x-4 mb-4">
                <div className="flex items-center space-x-1">
                  {getCategoryIcon(currentIdea.category)}
                  <span className="text-sm text-gray-600 capitalize">{currentIdea.category}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock size={16} className="text-gray-500" />
                  <span className="text-sm text-gray-600">{currentIdea.duration}</span>
                </div>
              </div>

              {!completedIdeas.includes(currentIdea.title) && (
                <Button
                  variant="secondary"
                  onClick={() => markAsCompleted(currentIdea)}
                  className="mt-2"
                >
                  Mark as Completed
                </Button>
              )}

              {completedIdeas.includes(currentIdea.title) && (
                <div className="text-purple-600 font-medium bg-gradient-to-r from-purple-50 to-blue-50 p-2 rounded-lg">
                  ✅ Completed! Great job taking care of yourself
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Categories */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(categoryConfig).map(([key, config]) => {
          const IconComponent = config.icon;
          return (
            <Card key={key} hover className="text-center cursor-pointer bg-gradient-to-br from-white to-purple-50/30">
              <CardContent className="py-4">
                <div className={`w-12 h-12 ${config.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                  <IconComponent size={24} />
                </div>
                <div className="text-sm font-medium text-gray-700">{config.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Completed Activities */}
      {selfCareActivities.filter(a => a.completed).length > 0 && (
        <Card className="bg-gradient-to-br from-white to-purple-50/30">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>🌟</span>
              <span>Your Completed Activities</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {selfCareActivities
                .filter(a => a.completed)
                .slice(0, 5)
                .map(activity => (
                  <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-100">
                    <div className="text-lg">
                      {selfCareIdeas.find(idea => idea.title === activity.activity_description)?.icon || '✨'}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{activity.activity_description}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(activity.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                    <div className="text-purple-600">✅</div>
                  </div>
                ))}
              {selfCareActivities.filter(a => a.completed).length > 5 && (
                <p className="text-center text-sm text-gray-500 pt-2">
                  And {selfCareActivities.filter(a => a.completed).length - 5} more activities...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};