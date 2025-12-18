import React, { useState, useEffect } from 'react';
import { Shield, Eye, EyeOff, Info } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { useCompany } from '../../hooks/useCompany';

export const DataSharingSettings: React.FC = () => {
  const [localSettings, setLocalSettings] = useState({
    share_mood_data: false,
    share_activity_data: false,
    share_vent_data: false,
    share_gratitude_data: false
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const { wellnessSettings, updateWellnessSettings, company, isCompanyEmployee } = useCompany();

  useEffect(() => {
    if (wellnessSettings) {
      setLocalSettings({
        share_mood_data: wellnessSettings.share_mood_data,
        share_activity_data: wellnessSettings.share_activity_data,
        share_vent_data: wellnessSettings.share_vent_data,
        share_gratitude_data: wellnessSettings.share_gratitude_data
      });
    }
  }, [wellnessSettings]);

  const handleSettingChange = (setting: keyof typeof localSettings, value: boolean) => {
    setLocalSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const { error } = await updateWellnessSettings(localSettings);
      if (error) {
        console.error('Error saving settings:', error);
        alert('Failed to save settings. Please try again.');
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const dataTypes = [
    {
      key: 'share_mood_data' as const,
      title: 'Mood Check-ins',
      description: 'Share your daily mood ratings and emotional well-being data',
      icon: '😊',
      risk: 'low'
    },
    {
      key: 'share_activity_data' as const,
      title: 'Wellness Activities',
      description: 'Share your self-care activities, gratitude entries, and wellness engagement',
      icon: '🌟',
      risk: 'low'
    },
    {
      key: 'share_gratitude_data' as const,
      title: 'Gratitude Entries',
      description: 'Share your gratitude journal entries (content remains private)',
      icon: '🙏',
      risk: 'medium'
    },
    {
      key: 'share_vent_data' as const,
      title: 'Vent Space Usage',
      description: 'Share frequency of vent space usage (content always remains private)',
      icon: '💭',
      risk: 'low'
    }
  ];

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'high': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (!isCompanyEmployee || !company) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <div className="text-4xl mb-4">🏢</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Not a Company Employee</h3>
          <p className="text-gray-600">
            Data sharing settings are only available for employees of companies using Bestieconnect.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
        <CardContent className="py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl flex items-center justify-center">
              <Shield size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-green-700 bg-clip-text text-transparent">
                Data Sharing Settings
              </h1>
              <p className="text-gray-600">
                Control what wellness data you share with {company.name}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Notice */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardContent className="py-4">
          <div className="flex items-start space-x-3">
            <Info className="text-purple-600 mt-1" size={20} />
            <div>
              <h3 className="font-medium text-purple-900 mb-2">Your Privacy is Protected</h3>
              <p className="text-purple-700 text-sm">
                All data sharing is completely optional. Your company will only see aggregated, anonymized insights. 
                Personal details, specific entries, and individual identities are never shared. You can change these settings anytime.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Sharing Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Choose What to Share</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {dataTypes.map((dataType) => (
              <div key={dataType.key} className="flex items-start justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="text-2xl">{dataType.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-gray-900">{dataType.title}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        dataType.risk === 'low' ? 'bg-green-100 text-green-700' :
                        dataType.risk === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {dataType.risk} risk
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{dataType.description}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handleSettingChange(dataType.key, !localSettings[dataType.key])}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                      localSettings[dataType.key] ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                        localSettings[dataType.key] ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <div className="text-sm font-medium text-gray-700 w-16">
                    {localSettings[dataType.key] ? (
                      <span className="text-green-600 flex items-center">
                        <Eye size={14} className="mr-1" />
                        Shared
                      </span>
                    ) : (
                      <span className="text-gray-500 flex items-center">
                        <EyeOff size={14} className="mr-1" />
                        Private
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div>
                <h4 className="font-medium text-gray-900">What your company sees:</h4>
                <p className="text-sm text-gray-600">
                  Only aggregated, anonymized data like "Team average mood: 4.2/5" or "85% engagement rate"
                </p>
              </div>
              <div className="flex space-x-3">
                {saved && (
                  <div className="flex items-center space-x-2 text-green-600">
                    <Shield size={16} />
                    <span className="text-sm font-medium">Settings Saved</span>
                  </div>
                )}
                <Button
                  onClick={saveSettings}
                  disabled={saving}
                  className="flex items-center space-x-2"
                >
                  {saving && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                  <span>{saving ? 'Saving...' : 'Save Settings'}</span>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* What's Shared vs Private */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-green-700">
              <Eye size={20} />
              <span>What's Shared (Anonymized)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Mood ratings (not specific entries)</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Activity frequency and engagement</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Wellness program participation</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>General wellness trends</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-red-700">
              <EyeOff size={20} />
              <span>Always Private</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span>Specific vent messages and content</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span>Personal gratitude journal entries</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span>Individual identity and personal details</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span>Therapy sessions and crisis support usage</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};