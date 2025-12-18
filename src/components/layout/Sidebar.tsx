import React from 'react';
import { useState, useEffect } from 'react';
// Import only the icons we need to reduce bundle size
import { Home } from 'lucide-react';
import { Brain } from 'lucide-react';
import { Ambulance } from 'lucide-react';
import { Heart } from 'lucide-react';
import { MessageCircle } from 'lucide-react';
import { BookOpen } from 'lucide-react';
import { Shuffle } from 'lucide-react';
import { Timer } from 'lucide-react';
import { Lightbulb } from 'lucide-react';
import { Target } from 'lucide-react';
import { User } from 'lucide-react';
import { X } from 'lucide-react';
import { Building } from 'lucide-react';
import { Mail } from 'lucide-react';
import { Shield } from 'lucide-react';
import { Users } from 'lucide-react';
import { UserCheck } from 'lucide-react';
import { Sparkles } from 'lucide-react';
import { TrendingUp } from 'lucide-react';
import { Building2 } from 'lucide-react';
import { Button } from '../ui/Button';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: string;
  onViewChange: (view: string) => void;
  accountMode?: 'individual' | 'company';
  onAccountModeChange?: (mode: 'individual' | 'company') => void;
  hasCompanyAccess?: boolean;
}

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'company-dashboard', label: 'Company Dashboard', icon: Building2, companyOnly: true },
  { id: 'company-requests', label: 'Company Requests', icon: Mail },
  { id: 'insights', label: 'AI Insights', icon: Brain },
  { id: 'buddy', label: 'Wellness Buddies', icon: Users },
  { id: 'quests', label: 'Personal Quests', icon: Target },
  { id: 'progress', label: 'Progress Tracker', icon: TrendingUp },
  { id: 'therapist', label: 'Book Therapist', icon: UserCheck },
  { id: 'mood', label: 'Mood Check-in', icon: Heart },
  { id: 'vent', label: 'Vent Space', icon: MessageCircle },
  { id: 'gratitude', label: 'Gratitude Journal', icon: BookOpen },
  { id: 'selfcare', label: 'Self-Care Ideas', icon: Shuffle },
  { id: 'affirmations', label: 'Daily Affirmations', icon: Sparkles },
  { id: 'suggestions', label: 'Daily Suggestions', icon: Lightbulb },
  { id: 'addiction', label: 'Recovery Journey', icon: Shield },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'enterprise', label: 'Enterprise Plans', icon: Building },
  { id: 'contact', label: 'Contact Us', icon: Mail },
  { id: 'crisis', label: 'Crisis Support', icon: Ambulance },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  currentView,
  onViewChange,
  accountMode = 'individual',
  onAccountModeChange,
  hasCompanyAccess = false
}) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Filter navigation items based on account mode and company access
  const filteredNavigationItems = navigationItems.filter(item => {
    // Hide company-only items if user doesn't have company access
    if (item.companyOnly && !hasCompanyAccess) {
      return false;
    }
    
    // In company mode, hide individual-specific items
    if (accountMode === 'company') {
      const individualOnlyItems = ['mood', 'vent', 'gratitude', 'selfcare', 'affirmations', 'suggestions', 'addiction', 'buddy', 'therapist'];
      return !individualOnlyItems.includes(item.id);
    }
    
    return true;
  });
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
        </div>
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 z-50 h-full w-64 bg-white/95 backdrop-blur-md shadow-xl transform transition-transform duration-300 ease-in-out
        lg:relative lg:translate-x-0 lg:shadow-lg lg:border-r lg:border-purple-100 lg:w-72
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between p-4 border-b border-purple-100 lg:hidden">
          <h2 className="text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-700 bg-clip-text text-transparent">
            {accountMode === 'company' ? 'Company Menu' : 'Menu'}
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X size={20} />
          </Button>
        </div>
        
        <nav className="p-4 overflow-y-auto h-full pb-20">
          {/* Account Mode Toggle for Mobile */}
          {hasCompanyAccess && (
            <div className="mb-4 lg:hidden">
              <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => {
                    onAccountModeChange?.('individual');
                    if (accountMode !== 'individual') {
                      // Switch to individual mode and reset to dashboard
                      onViewChange('dashboard');
                    }
                  }}
                  className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 ${
                    accountMode === 'individual'
                      ? 'bg-white text-purple-600 shadow-sm'
                      : 'text-gray-600'
                  }`}
                >
                  Individual
                </button>
                <button
                  onClick={() => onAccountModeChange?.('company')}
                  className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 ${
                    accountMode === 'company'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600'
                  }`}
                >
                  Company
                </button>
              </div>
            </div>
          )}
          
          <ul className="space-y-2">
            {filteredNavigationItems.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  onClick={() => {
                    onViewChange(id);
                    if (isMobile) onClose();
                  }}
                  className={`
                    w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-all duration-200 hover:scale-[1.02]
                    ${currentView === id 
                      ? accountMode === 'company'
                        ? 'bg-gradient-to-r from-blue-50 to-green-50 text-blue-700 border-r-4 border-blue-500 shadow-md'
                        : 'bg-gradient-to-r from-blue-50 to-purple-50 text-purple-700 border-r-4 border-purple-500 shadow-md'
                      : accountMode === 'company'
                        ? 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-green-50 hover:text-blue-700 hover:shadow-sm'
                        : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-purple-700 hover:shadow-sm'
                    }
                  `}
                >
                  <Icon size={20} />
                  <span className="font-medium text-sm lg:text-base">{label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
};