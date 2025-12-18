import React, { useState } from 'react';
import { User, Target, Clock, Heart, ArrowLeft, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface BuddyProfileProps {
  onProfileCreated: (profile: any) => void;
  onBack: () => void;
}

export const BuddyProfile: React.FC<BuddyProfileProps> = ({ onProfileCreated, onBack }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [formData, setFormData] = useState({
    display_name: '',
    age_range: '25-35',
    location: '',
    wellness_goals: [] as string[],
    preferred_activities: [] as string[],
    experience_level: 'beginner',
    availability: 'flexible',
    looking_for: 'accountability partner',
    personality_traits: [] as string[],
    bio: ''
  });

  const { user } = useAuth();

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const wellnessGoals = [
    'Reduce stress and anxiety',
    'Improve physical fitness',
    'Better sleep habits',
    'Mindfulness and meditation',
    'Healthy eating',
    'Work-life balance',
    'Addiction recovery',
    'Mental health support',
    'Building confidence',
    'Emotional regulation'
  ];

  const preferredActivities = [
    'Daily check-ins',
    'Mood tracking together',
    'Gratitude journaling',
    'Mindfulness sessions',
    'Goal setting',
    'Recovery support',
    'Workout accountability',
    'Healthy cooking',
    'Reading together',
    'Virtual hangouts'
  ];

  const personalityTraits = [
    'Empathetic',
    'Motivational',
    'Patient',
    'Encouraging',
    'Understanding',
    'Positive',
    'Reliable',
    'Supportive',
    'Non-judgmental',
    'Inspiring'
  ];

  const steps = [
    {
      title: "Basic Information",
      subtitle: "Tell us about yourself",
      component: (
        <div className="space-y-4 sm:space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Display Name *
            </label>
            <input
              type="text"
              value={formData.display_name}
              onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
              placeholder="How would you like your buddy to know you?"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Age Range
              </label>
              <select
                value={formData.age_range}
                onChange={(e) => setFormData({ ...formData, age_range: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
              >
                <option value="18-24">18-24</option>
                <option value="25-35">25-35</option>
                <option value="36-45">36-45</option>
                <option value="46-55">46-55</option>
                <option value="56+">56+</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Experience Level
              </label>
              <select
                value={formData.experience_level}
                onChange={(e) => setFormData({ ...formData, experience_level: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location (optional)
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
              placeholder="City, Country"
            />
          </div>
        </div>
      )
    },
    {
      title: "Wellness Goals",
      subtitle: "What do you want to achieve? (Select up to 5)",
      component: (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {wellnessGoals.map((goal) => (
            <button
              key={goal}
              onClick={() => {
                const goals = formData.wellness_goals.includes(goal)
                  ? formData.wellness_goals.filter(g => g !== goal)
                  : formData.wellness_goals.length < 5 
                    ? [...formData.wellness_goals, goal]
                    : formData.wellness_goals;
                setFormData({ ...formData, wellness_goals: goals });
              }}
              className={`p-3 text-left rounded-lg border-2 transition-all duration-200 text-sm sm:text-base ${
                formData.wellness_goals.includes(goal)
                  ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700'
                  : 'border-purple-200 hover:border-purple-300 hover:bg-purple-50'
              }`}
              type="button"
            >
              {goal}
            </button>
          ))}
        </div>
      )
    },
    {
      title: "Preferred Activities",
      subtitle: "What activities would you like to do with your buddy?",
      component: (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {preferredActivities.map((activity) => (
            <button
              key={activity}
              onClick={() => {
                const activities = formData.preferred_activities.includes(activity)
                  ? formData.preferred_activities.filter(a => a !== activity)
                  : [...formData.preferred_activities, activity];
                setFormData({ ...formData, preferred_activities: activities });
              }}
              className={`p-3 text-left rounded-lg border-2 transition-all duration-200 text-sm sm:text-base ${
                formData.preferred_activities.includes(activity)
                  ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700'
                  : 'border-purple-200 hover:border-purple-300 hover:bg-purple-50'
              }`}
              type="button"
            >
              {activity}
            </button>
          ))}
        </div>
      )
    },
    {
      title: "Personality & Preferences",
      subtitle: "Help us find your perfect match",
      component: (
        <div className="space-y-4 sm:space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Availability
            </label>
            <select
              value={formData.availability}
              onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
            >
              <option value="flexible">Flexible - I can adapt to my buddy's schedule</option>
              <option value="mornings">Mornings - I prefer morning check-ins</option>
              <option value="evenings">Evenings - I prefer evening check-ins</option>
              <option value="weekends">Weekends - I'm mostly available on weekends</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What are you looking for in a buddy?
            </label>
            <select
              value={formData.looking_for}
              onChange={(e) => setFormData({ ...formData, looking_for: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
            >
              <option value="accountability partner">Accountability Partner</option>
              <option value="emotional support">Emotional Support</option>
              <option value="motivation buddy">Motivation Buddy</option>
              <option value="learning partner">Learning Partner</option>
              <option value="recovery support">Recovery Support</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Personality Traits (Select traits that describe you)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {personalityTraits.map((trait) => (
                <button
                  key={trait}
                  onClick={() => {
                    const traits = formData.personality_traits.includes(trait)
                      ? formData.personality_traits.filter(t => t !== trait)
                      : [...formData.personality_traits, trait];
                    setFormData({ ...formData, personality_traits: traits });
                  }}
                  className={`p-2 text-sm rounded-lg border transition-all duration-200 ${
                    formData.personality_traits.includes(trait)
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                  type="button"
                >
                  {trait}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tell us about yourself (optional)
            </label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm sm:text-base"
              rows={4}
              placeholder="Share anything that would help us find you a great buddy match..."
            />
          </div>
        </div>
      )
    }
  ];

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return formData.display_name.trim().length > 0;
      case 1:
        return formData.wellness_goals.length > 0;
      case 2:
        return formData.preferred_activities.length > 0;
      case 3:
        return true;
      default:
        return false;
    }
  };

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      await handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('wellness_buddy_profiles')
        .upsert({
          user_id: user.id,
          ...formData
        }, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) throw error;

      onProfileCreated(data);
    } catch (error) {
      console.error('Error creating buddy profile:', error);
      alert('There was an error creating your profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6 px-4 sm:px-0">
      {/* Progress */}
      <div className="mb-6 sm:mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Step {currentStep + 1} of {steps.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Card className="shadow-xl border-purple-200">
        <CardHeader>
          <CardTitle className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <User className="text-purple-600" size={isMobile ? 20 : 24} />
              <span className="text-lg sm:text-xl">{steps[currentStep].title}</span>
            </div>
            <p className="text-purple-600 text-sm sm:text-base font-normal">{steps[currentStep].subtitle}</p>
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          {steps[currentStep].component}

          <div className="flex flex-col sm:flex-row justify-between mt-6 sm:mt-8 space-y-3 sm:space-y-0">
            <Button
              variant="outline"
              onClick={currentStep === 0 ? onBack : () => setCurrentStep(currentStep - 1)}
              className="flex items-center space-x-2 w-full sm:w-auto"
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </Button>
            
            <Button
              onClick={handleNext}
              disabled={!canProceed() || loading}
              className="flex items-center space-x-2 w-full sm:w-auto"
            >
              <span>{loading ? 'Creating...' : currentStep === steps.length - 1 ? 'Create Profile' : 'Next'}</span>
              {!loading && <ArrowRight size={16} />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};