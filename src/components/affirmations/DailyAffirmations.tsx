import React, { useState } from 'react';
import { RefreshCw, Heart, Star, Copy } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

const affirmations = [
  "I am capable of handling whatever challenges come my way with grace and strength.",
  "I choose to focus on what I can control and let go of what I cannot.",
  "I am worthy of love, respect, and all the good things life has to offer.",
  "My thoughts and feelings are valid, and I trust myself to make good decisions.",
  "I am growing stronger and wiser with each experience I encounter.",
  "I deserve to take up space and express my authentic self.",
  "I am resilient, and I have overcome challenges before.",
  "I choose to be kind to myself and treat myself with compassion.",
  "I am exactly where I need to be in my journey of personal growth.",
  "I have the power to create positive change in my life and the world around me.",
  "I am grateful for my unique gifts and the value I bring to others.",
  "I trust in my ability to learn, adapt, and thrive in any situation.",
  "I am deserving of rest, peace, and moments of pure joy.",
  "I choose to see opportunities for growth in every challenge I face.",
  "I am enough, just as I am, and I am constantly becoming who I'm meant to be."
];

const categories = [
  { id: 'strength', label: 'Strength', icon: '💪', color: 'bg-red-100 text-red-600' },
  { id: 'peace', label: 'Peace', icon: '🕊️', color: 'bg-blue-100 text-blue-600' },
  { id: 'growth', label: 'Growth', icon: '🌱', color: 'bg-green-100 text-green-600' },
  { id: 'love', label: 'Self-Love', icon: '💝', color: 'bg-pink-100 text-pink-600' }
];

export const DailyAffirmations: React.FC = () => {
  const [currentAffirmation, setCurrentAffirmation] = useState(
    affirmations[Math.floor(Math.random() * affirmations.length)]
  );
  const [savedAffirmations, setSavedAffirmations] = useState<string[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shareMessage, setShareMessage] = useState('');

  const getNewAffirmation = () => {
    setIsAnimating(true);
    
    setTimeout(() => {
      let newAffirmation;
      do {
        newAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
      } while (newAffirmation === currentAffirmation);
      
      setCurrentAffirmation(newAffirmation);
      setIsAnimating(false);
    }, 300);
  };

  const saveAffirmation = () => {
    if (!savedAffirmations.includes(currentAffirmation)) {
      setSavedAffirmations([...savedAffirmations, currentAffirmation]);
    }
  };

  const copyToClipboard = async () => {
    const shareText = `🌟 Daily Affirmation 🌟\n\n"${currentAffirmation}"\n\n✨ Shared from Bestieconnect`;
    
    try {
      await navigator.clipboard.writeText(shareText);
      setShareMessage('Affirmation copied to clipboard!');
      setTimeout(() => setShareMessage(''), 3000);
    } catch (err) {
      console.error('Failed to copy:', err);
      setShareMessage('Failed to copy to clipboard');
      setTimeout(() => setShareMessage(''), 3000);
    }
  };

  const reflectionPrompts = [
    "How does this affirmation resonate with your current situation?",
    "What small step can you take today to embody this affirmation?",
    "How might this affirmation help you overcome a current challenge?",
    "What feelings arise when you read this affirmation?"
  ];

  const currentPrompt = reflectionPrompts[Math.floor(Math.random() * reflectionPrompts.length)];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Main Affirmation Card */}
      <Card className="text-center bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 border-purple-200 shadow-lg relative overflow-hidden">
        {/* Bestieconnect Watermark */}
        <div className="absolute top-4 right-4 opacity-20">
          <div className="flex items-center space-x-1 text-purple-600">
            <Heart size={16} />
            <span className="text-xs font-semibold">Bestieconnect</span>
          </div>
        </div>
        
        <CardHeader>
          <CardTitle className="flex items-center justify-center space-x-2">
            <div className="text-2xl">✨</div>
            <span>Today's Affirmation</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="py-8">
          <div className={`transition-opacity duration-300 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
            <div className="text-4xl mb-6">🌸</div>
            <blockquote className="text-xl text-purple-800 italic leading-relaxed mb-6 px-4 relative">
              "{currentAffirmation}"
              {/* Decorative elements */}
              <div className="absolute -top-2 -left-2 text-purple-300 text-3xl">"</div>
              <div className="absolute -bottom-4 -right-2 text-purple-300 text-3xl">"</div>
            </blockquote>
            
            {/* Bestieconnect branding */}
            <div className="flex items-center justify-center space-x-2 mb-6 text-purple-600">
              <Heart size={16} />
              <span className="text-sm font-medium">Bestieconnect</span>
              <span className="text-xs opacity-75">• Your wellness companion</span>
            </div>
          </div>
          
          <div className="flex justify-center space-x-3 mb-4">
            <Button
              onClick={getNewAffirmation}
              variant="outline"
              className="flex items-center space-x-2"
              disabled={isAnimating}
            >
              <RefreshCw size={16} className={isAnimating ? 'animate-spin' : ''} />
              <span>New Affirmation</span>
            </Button>
            <Button
              onClick={saveAffirmation}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <Heart size={16} />
              <span>Save</span>
            </Button>
          </div>

          {/* Share Button */}
          <div className="flex justify-center space-x-3 mb-4">
            <Button
              onClick={copyToClipboard}
              size="sm"
              className="flex items-center space-x-1"
            >
              <Copy size={16} />
              <span>Share</span>
            </Button>
          </div>

          {/* Share Message */}
          {shareMessage && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
              <p className="text-green-700 text-sm text-center">{shareMessage}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Categories */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((category) => (
          <Card key={category.id} hover className="text-center cursor-pointer bg-gradient-to-br from-white to-purple-50/30">
            <CardContent className="py-4">
              <div className="text-2xl mb-2">{category.icon}</div>
              <div className="text-sm font-medium text-gray-700">{category.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Reflection Prompt */}
      <Card className="bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50 border-purple-200 shadow-md">
        <CardContent className="py-6">
          <div className="flex items-start space-x-3">
            <div className="text-purple-600 mt-1">💭</div>
            <div>
              <h3 className="font-medium bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-2">Reflection Prompt</h3>
              <p className="text-purple-700">{currentPrompt}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Saved Affirmations */}
      {savedAffirmations.length > 0 && (
        <Card className="bg-gradient-to-br from-white to-purple-50/30">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Star className="text-purple-500" size={20} />
              <span>Your Saved Affirmations</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {savedAffirmations.map((affirmation, index) => (
                <div key={index} className="p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-100">
                  <p className="text-purple-700 italic">"{affirmation}"</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips */}
      <Card className="bg-gradient-to-br from-white to-purple-50/30">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>💡</span>
            <span>Making Affirmations Work</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="text-purple-600 mt-1">💫</div>
              <div>
                <h4 className="font-medium text-purple-900">Say it with feeling</h4>
                <p className="text-sm text-gray-600">Connect emotionally with the words, don't just repeat them</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="text-blue-600 mt-1">🔄</div>
              <div>
                <h4 className="font-medium text-purple-900">Repeat throughout the day</h4>
                <p className="text-sm text-gray-600">The more you hear positive messages, the more your brain believes them</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="text-indigo-600 mt-1">📝</div>
              <div>
                <h4 className="font-medium text-purple-900">Write them down</h4>
                <p className="text-sm text-gray-600">Writing engages different parts of your brain and reinforces the message</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};