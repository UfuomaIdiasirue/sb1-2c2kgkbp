import React, { useState } from 'react';
import { Phone, Globe, Heart, AlertTriangle, Clock, MapPin } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';

interface CrisisHotline {
  country: string;
  region: string;
  government: boolean;
  name: string;
  phone: string;
  website?: string;
  available: string;
  description: string;
  languages?: string[];
}

export const CrisisSupport: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState<'america' | 'europe' | 'asia' | 'africa'>('america');

  const crisisHotlines: Record<string, CrisisHotline[]> = {
    america: [
      {
        country: 'United States',
        region: 'america',
        government: true,
        name: '988 Suicide & Crisis Lifeline',
        phone: '988',
        website: 'https://988lifeline.org',
        available: '24/7',
        description: 'Free and confidential emotional support for people in suicidal crisis or emotional distress.',
        languages: ['English', 'Spanish']
      },
      {
        country: 'United States',
        region: 'america',
        government: true,
        name: 'Crisis Text Line',
        phone: 'Text HOME to 741741',
        website: 'https://crisistextline.org',
        available: '24/7',
        description: 'Free crisis support via text message.',
        languages: ['English', 'Spanish']
      },
      {
        country: 'Canada',
        region: 'america',
        government: true,
        name: 'Talk Suicide Canada',
        phone: '1-833-456-4566',
        website: 'https://talksuicide.ca',
        available: '24/7',
        description: 'National suicide prevention service.',
        languages: ['English', 'French']
      },
      {
        country: 'Mexico',
        region: 'america',
        government: true,
        name: 'Línea de la Vida',
        phone: '800-911-2000',
        available: '24/7',
        description: 'National suicide prevention hotline.',
        languages: ['Spanish']
      },
      {
        country: 'Brazil',
        region: 'america',
        government: true,
        name: 'Centro de Valorização da Vida (CVV)',
        phone: '188',
        website: 'https://cvv.org.br',
        available: '24/7',
        description: 'Emotional support and suicide prevention.',
        languages: ['Portuguese']
      }
    ],
    europe: [
      {
        country: 'United Kingdom',
        region: 'europe',
        government: true,
        name: 'Samaritans',
        phone: '116 123',
        website: 'https://samaritans.org',
        available: '24/7',
        description: 'Free support for anyone in emotional distress.',
        languages: ['English']
      },
      {
        country: 'Germany',
        region: 'europe',
        government: true,
        name: 'Telefonseelsorge',
        phone: '0800 111 0 111 or 0800 111 0 222',
        website: 'https://telefonseelsorge.de',
        available: '24/7',
        description: 'Telephone counseling service.',
        languages: ['German']
      },
      {
        country: 'France',
        region: 'europe',
        government: true,
        name: 'SOS Amitié',
        phone: '09 72 39 40 50',
        website: 'https://sos-amitie.org',
        available: '24/7',
        description: 'Emotional support and suicide prevention.',
        languages: ['French']
      },
      {
        country: 'Netherlands',
        region: 'europe',
        government: true,
        name: '113 Suicide Prevention',
        phone: '113',
        website: 'https://113.nl',
        available: '24/7',
        description: 'National suicide prevention hotline.',
        languages: ['Dutch']
      },
      {
        country: 'Spain',
        region: 'europe',
        government: true,
        name: 'Teléfono de la Esperanza',
        phone: '717 003 717',
        website: 'https://telefonodelaesperanza.org',
        available: '24/7',
        description: 'Crisis intervention and suicide prevention.',
        languages: ['Spanish']
      },
      {
        country: 'Italy',
        region: 'europe',
        government: true,
        name: 'Telefono Amico Italia',
        phone: '02 2327 2327',
        website: 'https://telefonoamico.it',
        available: '24/7',
        description: 'Emotional support service.',
        languages: ['Italian']
      }
    ],
    asia: [
      {
        country: 'Japan',
        region: 'asia',
        government: true,
        name: 'TELL Lifeline',
        phone: '03-5774-0992',
        website: 'https://telljp.com',
        available: '9 AM - 11 PM',
        description: 'Crisis hotline for English speakers in Japan.',
        languages: ['English', 'Japanese']
      },
      {
        country: 'South Korea',
        region: 'asia',
        government: true,
        name: 'Korea Suicide Prevention Center',
        phone: '1393',
        available: '24/7',
        description: 'National suicide prevention hotline.',
        languages: ['Korean']
      },
      {
        country: 'India',
        region: 'asia',
        government: true,
        name: 'AASRA',
        phone: '91-22-27546669',
        website: 'http://aasra.info',
        available: '24/7',
        description: 'Suicide prevention helpline.',
        languages: ['English', 'Hindi']
      },
      {
        country: 'Singapore',
        region: 'asia',
        government: true,
        name: 'Samaritans of Singapore (SOS)',
        phone: '1767',
        website: 'https://sos.org.sg',
        available: '24/7',
        description: 'Emotional support for those in crisis.',
        languages: ['English', 'Mandarin', 'Malay', 'Tamil']
      },
      {
        country: 'Australia',
        region: 'asia',
        government: true,
        name: 'Lifeline Australia',
        phone: '13 11 14',
        website: 'https://lifeline.org.au',
        available: '24/7',
        description: 'Crisis support and suicide prevention.',
        languages: ['English']
      }
    ],
    africa: [
      {
        country: 'South Africa',
        region: 'africa',
        government: true,
        name: 'South African Depression and Anxiety Group (SADAG)',
        phone: '0800 567 567',
        website: 'https://sadag.org',
        available: '8 AM - 8 PM',
        description: 'Mental health support and crisis intervention.',
        languages: ['English', 'Afrikaans']
      },
      {
        country: 'Kenya',
        region: 'africa',
        government: true,
        name: 'Befrienders Kenya',
        phone: '0722 178 177',
        available: '24/7',
        description: 'Emotional support and suicide prevention.',
        languages: ['English', 'Swahili']
      },
      {
        country: 'Nigeria',
        region: 'africa',
        government: true,
        name: 'Mentally Aware Nigeria Initiative (MANI)',
        phone: '0809 111 1119',
        available: '9 AM - 9 PM',
        description: 'Mental health support and crisis intervention.',
        languages: ['English']
      },
      {
        country: 'Egypt',
        region: 'africa',
        government: true,
        name: 'Befrienders Cairo',
        phone: '762 1602',
        available: '7 PM - 10 PM',
        description: 'Emotional support service.',
        languages: ['Arabic', 'English']
      }
    ]
  };

  const regions = [
    { id: 'america', label: 'Americas', icon: '🌎', color: 'bg-blue-100 text-blue-700' },
    { id: 'europe', label: 'Europe', icon: '🌍', color: 'bg-green-100 text-green-700' },
    { id: 'asia', label: 'Asia & Oceania', icon: '🌏', color: 'bg-purple-100 text-purple-700' },
    { id: 'africa', label: 'Africa', icon: '🌍', color: 'bg-orange-100 text-orange-700' }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Emergency Banner */}
      <Card className="bg-gradient-to-r from-red-50 to-pink-50 border-red-200 shadow-xl">
        <CardContent className="text-center py-8">
          <div className="text-5xl mb-4">🚨</div>
          <h1 className="text-3xl font-bold text-red-700 mb-4">
            Crisis Support & Emergency Resources
          </h1>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-red-100 shadow-lg max-w-4xl mx-auto">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <AlertTriangle className="text-red-600" size={24} />
              <h2 className="text-xl font-bold text-red-700">If you're in immediate danger</h2>
            </div>
            <p className="text-red-700 text-lg mb-4">
              Call your local emergency services immediately:
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="bg-red-100 p-3 rounded-lg">
                <div className="font-bold text-red-800">USA/Canada</div>
                <div className="text-2xl font-bold text-red-700">911</div>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <div className="font-bold text-red-800">Europe</div>
                <div className="text-2xl font-bold text-red-700">112</div>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <div className="font-bold text-red-800">UK</div>
                <div className="text-2xl font-bold text-red-700">999</div>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <div className="font-bold text-red-800">Australia</div>
                <div className="text-2xl font-bold text-red-700">000</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Important Message */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="py-6">
          <div className="flex items-start space-x-4">
            <Heart className="text-blue-600 mt-1" size={24} />
            <div>
              <h3 className="text-lg font-semibold text-blue-900 mb-2">You Are Not Alone</h3>
              <p className="text-blue-800 leading-relaxed">
                If you're experiencing thoughts of self-harm or suicide, please reach out for help immediately. 
                These crisis hotlines are staffed by trained professionals who care about you and want to help. 
                Your life has value, and there are people who want to support you through difficult times.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Region Selector */}
      <div className="flex flex-wrap justify-center gap-4">
        {regions.map((region) => (
          <button
            key={region.id}
            onClick={() => setSelectedRegion(region.id as any)}
            className={`flex items-center space-x-2 px-6 py-3 rounded-full font-medium transition-all duration-200 ${
              selectedRegion === region.id
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg scale-105'
                : `${region.color} hover:scale-105 shadow-md`
            }`}
          >
            <span className="text-xl">{region.icon}</span>
            <span>{region.label}</span>
          </button>
        ))}
      </div>

      {/* Crisis Hotlines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {crisisHotlines[selectedRegion].filter(hotline => hotline.government).map((hotline, index) => (
          <Card key={index} className="hover:shadow-xl transition-all duration-300 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
                  <Phone size={16} className="text-white" />
                </div>
                <div>
                  <div className="text-lg font-bold text-gray-900">{hotline.name}</div>
                  <div className="text-sm text-gray-600 flex items-center space-x-1">
                    <MapPin size={12} />
                    <span>{hotline.country}</span>
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-gray-700">{hotline.description}</p>
                
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border border-purple-100">
                  <div className="flex items-center space-x-2 mb-2">
                    <Phone className="text-purple-600" size={16} />
                    <span className="font-semibold text-gray-900">Phone:</span>
                  </div>
                  <div className="text-2xl font-bold text-purple-700 mb-2">{hotline.phone}</div>
                  
                  <div className="flex items-center space-x-2 mb-2">
                    <Clock className="text-green-600" size={16} />
                    <span className="font-semibold text-gray-900">Available:</span>
                    <span className="text-green-700 font-medium">{hotline.available}</span>
                  </div>

                  {hotline.languages && (
                    <div className="flex items-center space-x-2 mb-2">
                      <Globe className="text-blue-600" size={16} />
                      <span className="font-semibold text-gray-900">Languages:</span>
                      <span className="text-blue-700">{hotline.languages.join(', ')}</span>
                    </div>
                  )}
                </div>

                {hotline.website && (
                  <a
                    href={hotline.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-purple-600 hover:text-purple-700 font-medium transition-colors"
                  >
                    <Globe size={16} />
                    <span>Visit Website</span>
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Resources */}
      <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Heart size={24} className="text-green-600" />
            <span>Additional Mental Health Resources</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">International Resources</h4>
              <ul className="space-y-2 text-gray-700">
                <li>• <strong>International Association for Suicide Prevention:</strong> iasp.info</li>
                <li>• <strong>World Health Organization:</strong> who.int/mental_disorders</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Online Support</h4>
              <ul className="space-y-2 text-gray-700">
                <li>• <strong>NAMI:</strong> National Alliance on Mental Illness</li>
                <li>• <strong>Mental Health America:</strong> mhanational.org</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Warning Signs */}
      <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle size={24} className="text-yellow-600" />
            <span>Warning Signs to Watch For</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">In Yourself</h4>
              <ul className="space-y-1 text-gray-700">
                <li>• Persistent feelings of hopelessness</li>
                <li>• Thoughts of self-harm or suicide</li>
                <li>• Extreme mood changes</li>
                <li>• Withdrawal from friends and activities</li>
                <li>• Changes in eating or sleeping patterns</li>
                <li>• Increased use of alcohol or drugs</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">In Others</h4>
              <ul className="space-y-1 text-gray-700">
                <li>• Talking about wanting to die</li>
                <li>• Looking for ways to end their life</li>
                <li>• Talking about feeling hopeless or having no purpose</li>
                <li>• Talking about being a burden to others</li>
                <li>• Increasing use of alcohol or drugs</li>
                <li>• Acting anxious, agitated, or reckless</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Disclaimer */}
      <div className="text-center text-sm text-gray-600 max-w-3xl mx-auto">
        <p>
          <strong>Disclaimer:</strong> This information is provided for educational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. 
          Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
        </p>
      </div>
    </div>
  );
};