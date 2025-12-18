import React from 'react';
import { Heart, User, Menu, LogOut } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../hooks/useAuth';

interface HeaderProps {
  onMenuClick: () => void;
  profile?: any;
  accountMode?: 'individual' | 'company';
  onAccountModeChange?: (mode: 'individual' | 'company') => void;
  hasCompanyAccess?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  onMenuClick, 
  profile, 
  accountMode = 'individual',
  onAccountModeChange,
  hasCompanyAccess = false
}) => {
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <header className="bg-white/90 backdrop-blur-md shadow-lg border-b border-purple-100 sticky top-0 z-50 h-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" onClick={onMenuClick} className="lg:hidden p-1.5 sm:p-2">
              <Menu size={20} />
            </Button>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                <Heart className="w-3 h-3 sm:w-5 sm:h-5 text-white drop-shadow-sm" />
              </div>
              <h1 className="text-base sm:text-lg lg:text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-700 bg-clip-text text-transparent hidden sm:block">
                Bestieconnect
              </h1>
            </div>
          </div>
          
          {/* Account Mode Toggle */}
          {hasCompanyAccess && onAccountModeChange && (
            <div className="hidden md:flex items-center space-x-1 bg-white rounded-lg p-1 shadow-md border border-gray-200">
              <button
                onClick={() => onAccountModeChange('individual')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                  accountMode === 'individual'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Individual
              </button>
              <button
                onClick={() => onAccountModeChange('company')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                  accountMode === 'company'
                    ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Company
              </button>
            </div>
          )}
          
          <div className="flex items-center space-x-4">
            {profile ? (
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center border border-purple-200">
                  <User size={12} className="sm:w-4 sm:h-4 text-purple-600" />
                </div>
                <span className="hidden md:block text-xs sm:text-sm font-medium text-gray-700 max-w-20 sm:max-w-24 truncate">
                  {profile.name || 'User'}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  className="flex items-center space-x-1 p-1.5 sm:p-2"
                >
                  <LogOut size={14} className="sm:w-4 sm:h-4" />
                  <span className="hidden lg:block">Sign Out</span>
                </Button>
              </div>
            ) : (
              <Button size="sm">Sign In</Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};