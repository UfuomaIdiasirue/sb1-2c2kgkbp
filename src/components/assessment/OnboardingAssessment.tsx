import React, { useState } from 'react';
import { ChevronRight, CheckCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface OnboardingAssessmentProps {
  onComplete: () => void;
}

interface AssessmentData {
  primaryUseCase: string[];
  desiredFeatures: string[];
  weeklyGoal: string;
}

export const OnboardingAssessment: React.FC<OnboardingAssessmentProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<AssessmentData>({
    primaryUseCase: [],
    desiredFeatures: [],
    weeklyGoal: ''
  });

  const { user } = useAuth();

  const steps = [
    {
      title: "What brings you here?",
      subtitle: "Select all that apply",
      type: "multi-select",
      options: [
        "Work stress management",
        "Dating/relationship wellness", 
        "Founder mental resilience",
        "Personal growth"
      ],
      field: "primaryUseCase"
    },
    {
      title: "Which features interest you most?",
      subtitle: "Choose your preferred wellness tools",
      type: "multi-select",
      options: [
        "Mood tracking",
        "Venting space",
        "Gratitude journal",
        "Self-care ideas",
        "Daily affirmations",
        "Break reminders"
      ],
      field: "desiredFeatures"
    },
    {
      title: "How often will you use this?",
      subtitle: "Help us personalize your experience",
      type: "single-select",
      options: [
        { value: "daily", label: "Daily" },
        { value: "weekly", label: "Weekly" },
        { value: "when-needed", label: "When needed" }
      ],
      field: "weeklyGoal"
    }
  ];

  const currentStepData = steps[currentStep];

  const handleOptionSelect = (option: string | { value: string; label: string }) => {
    const { field, type } = currentStepData;
    const value = typeof option === 'string' ? option : option.value;

    if (type === 'multi-select') {
      const currentValues = formData[field as keyof AssessmentData] as string[];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];
      
      setFormData(prev => ({ ...prev, [field]: newValues }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const canProceed = () => {
    const { field, type } = currentStepData;
    const value = formData[field as keyof AssessmentData];
    
    if (type === 'multi-select') {
      return Array.isArray(value) && value.length > 0;
    }
    return Boolean(value);
  };

  const saveAssessment = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('assessment_responses')
        .insert({
          user_id: user.id,
          primary_use_case: formData.primaryUseCase,
          desired_features: formData.desiredFeatures,
          weekly_goal: formData.weeklyGoal
        });

      if (error) throw error;
      onComplete();
    } catch (error) {
      console.error('Error saving assessment:', error);
    }
  };

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setLoading(true);
      await saveAssessment();
      setLoading(false);
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 p-4 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Step {currentStep + 1} of {steps.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <Card className="animate-fade-in shadow-xl border-purple-200">
          <CardHeader>
            <CardTitle className="text-2xl text-center mb-2 bg-gradient-to-r from-blue-600 to-purple-700 bg-clip-text text-transparent">
              {currentStepData.title}
            </CardTitle>
            <p className="text-purple-600 text-center">{currentStepData.subtitle}</p>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-3">
              {currentStepData.options.map((option, index) => {
                const isObject = typeof option === 'object';
                const value = isObject ? option.value : option;
                const label = isObject ? option.label : option;
                const isSelected = currentStepData.type === 'multi-select' 
                  ? (formData[currentStepData.field as keyof AssessmentData] as string[]).includes(value)
                  : formData[currentStepData.field as keyof AssessmentData] === value;

                return (
                  <button
                    key={index}
                    onClick={() => handleOptionSelect(option)}
                    className={`
                      w-full p-4 text-left rounded-lg border-2 transition-all duration-200 flex items-center justify-between
                      ${isSelected 
                        ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700 shadow-md' 
                        : 'border-purple-200 hover:border-purple-300 hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50'
                      }
                    `}
                  >
                    <span className="font-medium">{label}</span>
                    {isSelected && <CheckCircle size={20} className="text-purple-500" />}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
              >
                Previous
              </Button>
              
              <Button
                onClick={handleNext}
                disabled={!canProceed() || loading}
                className="flex items-center space-x-2"
              >
                <span>{loading ? 'Saving...' : currentStep === steps.length - 1 ? 'Complete Setup' : 'Next'}</span>
                {!loading && <ChevronRight size={16} />}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};