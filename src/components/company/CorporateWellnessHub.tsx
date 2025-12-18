import React, { useState, useEffect } from 'react';
import { Target, Plus, Calendar, Trophy, Users, Clock, Search, Filter, Send } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface CorporateWellnessHubProps {
  company: any;
}

interface Challenge {
  id: string;
  company_id: string;
  title: string;
  description: string;
  challenge_type: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
}

interface ChallengeTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  duration_days: number;
  difficulty_level: string;
  instructions: string;
  success_metrics: string;
}

export const CorporateWellnessHub: React.FC<CorporateWellnessHubProps> = ({ company }) => {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [challengeTemplates, setChallengeTemplates] = useState<ChallengeTemplate[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [showCoachingModal, setShowCoachingModal] = useState(false);
  const [showEnterpriseModal, setShowEnterpriseModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isMobile, setIsMobile] = useState(false);
  
  const [newChallenge, setNewChallenge] = useState({
    title: '',
    description: '',
    challenge_type: 'wellness',
    start_date: new Date().toISOString().split('T')[0],
    end_date: ''
  });

  const [coachingForm, setCoachingForm] = useState({
    session_type: 'stress_management',
    preferred_date: '',
    preferred_time: 'morning',
    team_size: '',
    department: '',
    specific_goals: '',
    additional_notes: ''
  });

  const [enterpriseForm, setEnterpriseForm] = useState({
    service_type: '',
    team_size: '',
    duration_months: '3',
    budget_range: '',
    specific_needs: '',
    contact_person: '',
    phone: '',
    additional_notes: ''
  });

  const { user } = useAuth();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    fetchChallengeTemplates();
  }, []);

  useEffect(() => {
    if (company?.id) {
      fetchChallenges();
    }
  }, [company]);

  const fetchChallenges = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('company_challenges')
        .select('*')
        .eq('company_id', company.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setChallenges(data || []);
    } catch (error) {
      console.error('Error fetching challenges:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChallengeTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('wellness_challenges_library')
        .select('*')
        .eq('is_active', true)
        .order('title');

      if (error) throw error;
      setChallengeTemplates(data || []);
    } catch (error) {
      console.error('Error fetching challenge templates:', error);
    }
  };

  const createChallenge = async () => {
    if (!user || !newChallenge.title.trim()) return;

    try {
      const { data, error } = await supabase
        .from('company_challenges')
        .insert({
          company_id: company.id,
          ...newChallenge
        })
        .select()
        .single();

      if (error) throw error;

      setChallenges(prev => [data, ...prev]);
      setNewChallenge({
        title: '',
        description: '',
        challenge_type: 'wellness',
        start_date: new Date().toISOString().split('T')[0],
        end_date: ''
      });
      setShowCreateModal(false);
      alert('Challenge created successfully!');
    } catch (error) {
      console.error('Error creating challenge:', error);
      alert('Failed to create challenge. Please try again.');
    }
  };

  const createFromTemplate = async (template: ChallengeTemplate) => {
    try {
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + template.duration_days);

      const { data, error } = await supabase
        .from('company_challenges')
        .insert({
          company_id: company.id,
          title: template.title,
          description: template.description,
          challenge_type: template.category,
          start_date: new Date().toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0]
        })
        .select()
        .single();

      if (error) throw error;

      setChallenges(prev => [data, ...prev]);
      setShowTemplatesModal(false);
      alert('Challenge created from template!');
    } catch (error) {
      console.error('Error creating challenge from template:', error);
      alert('Failed to create challenge. Please try again.');
    }
  };

  const submitCoachingRequest = async () => {
    if (!user || !coachingForm.team_size || !company?.id) return;

    try {
      setLoading(true);
      const { error } = await supabase
        .from('group_coaching_requests')
        .insert({
          company_id: company.id,
          requested_by: user.id,
          session_type: coachingForm.session_type,
          preferred_date: coachingForm.preferred_date || null,
          preferred_time: coachingForm.preferred_time,
          team_size: parseInt(coachingForm.team_size),
          department: coachingForm.department,
          specific_goals: coachingForm.specific_goals,
          additional_notes: coachingForm.additional_notes
        });

      if (error) throw error;

      alert('Coaching session request submitted! Our team will contact you within 24 hours.');
      setCoachingForm({
        session_type: 'stress_management',
        preferred_date: '',
        preferred_time: 'morning',
        team_size: '',
        department: '',
        specific_goals: '',
        additional_notes: ''
      });
      setShowCoachingModal(false);
    } catch (error) {
      console.error('Error submitting coaching request:', error);
      alert('Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const submitEnterpriseRequest = async () => {
    if (!user || !enterpriseForm.service_type || !enterpriseForm.team_size || !company?.id) return;

    try {
      setLoading(true);
      const { error } = await supabase
        .from('enterprise_services')
        .insert({
          company_id: company.id,
          service_type: enterpriseForm.service_type,
          team_size: parseInt(enterpriseForm.team_size),
          duration_months: parseInt(enterpriseForm.duration_months),
          budget_range: enterpriseForm.budget_range,
          specific_needs: enterpriseForm.specific_needs,
          contact_person: enterpriseForm.contact_person,
          phone: enterpriseForm.phone,
          additional_notes: enterpriseForm.additional_notes
        });

      if (error) throw error;

      alert('Enterprise service request submitted! Our team will contact you within 24 hours.');
      setEnterpriseForm({
        service_type: 'executive_coaching',
        team_size: '',
        duration_months: '3',
        budget_range: '',
        specific_needs: '',
        contact_person: '',
        phone: '',
        additional_notes: ''
      });
      setShowEnterpriseModal(false);
    } catch (error) {
      console.error('Error submitting enterprise request:', error);
      alert('Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const challengeTypes = [
    { value: 'wellness', label: 'General Wellness', icon: '🌟' },
    { value: 'fitness', label: 'Fitness Challenge', icon: '💪' },
    { value: 'mindfulness', label: 'Mindfulness', icon: '🧘‍♀️' },
    { value: 'nutrition', label: 'Nutrition', icon: '🥗' },
    { value: 'team_building', label: 'Team Building', icon: '🤝' },
    { value: 'stress_management', label: 'Stress Management', icon: '🌿' },
    { value: 'work_life_balance', label: 'Work-Life Balance', icon: '⚖️' },
    { value: 'mental_health', label: 'Mental Health', icon: '🧠' }
  ];

  const sessionTypes = [
    { value: 'stress_management', label: 'Stress Management Workshop' },
    { value: 'team_building', label: 'Team Building Session' },
    { value: 'mindfulness', label: 'Mindfulness Training' },
    { value: 'leadership_wellness', label: 'Leadership Wellness' },
    { value: 'burnout_prevention', label: 'Burnout Prevention' },
    { value: 'work_life_balance', label: 'Work-Life Balance' }
  ];

  const enterpriseServices = [
    { value: 'executive_coaching', label: 'Executive Wellness Coaching' },
    { value: 'leadership_training', label: 'Leadership Mental Health Training' },
    { value: 'crisis_intervention', label: 'Crisis Intervention Program' },
    { value: 'wellness_consulting', label: 'Wellness Strategy Consulting' },
    { value: 'mental_health_first_aid', label: 'Mental Health First Aid Training' },
    { value: 'burnout_prevention', label: 'Burnout Prevention Program' }
  ];

  const getChallengeIcon = (type: string) => {
    const challenge = challengeTypes.find(c => c.value === type);
    return challenge?.icon || '🎯';
  };

  const filteredTemplates = challengeTemplates.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || template.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(challengeTemplates.map(t => t.category)));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading wellness programs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header - Responsive */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Corporate Wellness Hub</h2>
          <p className="text-sm sm:text-base text-gray-600">Create and manage company-wide wellness programs</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
          <Button
            onClick={() => setShowTemplatesModal(true)}
            variant="outline"
            className="flex items-center space-x-2 w-full sm:w-auto"
          >
            <Target size={16} />
            <span>Browse Templates</span>
          </Button>
          <Button
            onClick={() => setShowEnterpriseModal(true)}
            variant="secondary"
            className="flex items-center space-x-2 w-full sm:w-auto"
          >
            <Trophy size={16} />
            <span>Enterprise Services</span>
          </Button>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-blue-600 w-full sm:w-auto"
          >
            <Plus size={16} />
            <span>Create Challenge</span>
          </Button>
        </div>
      </div>

      {/* Active Challenges - Responsive */}
      {challenges.length === 0 ? (
        <Card className="text-center py-8 sm:py-12">
          <CardContent>
            <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">🎯</div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No wellness challenges yet</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-4">
              Create your first company wellness challenge to boost team engagement and health.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => setShowTemplatesModal(true)} variant="outline">
                Browse Templates
              </Button>
              <Button onClick={() => setShowCreateModal(true)}>
                Create Custom Challenge
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {challenges.map((challenge) => (
            <Card key={challenge.id} className="hover:shadow-lg transition-all duration-300">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="text-xl sm:text-2xl">{getChallengeIcon(challenge.challenge_type)}</div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{challenge.title}</h3>
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                        {challengeTypes.find(t => t.value === challenge.challenge_type)?.label}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 mb-3 sm:mb-4 text-sm">{challenge.description}</p>

                <div className="space-y-2 mb-3 sm:mb-4 text-xs sm:text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Start Date:</span>
                    <span className="font-medium">
                      {new Date(challenge.start_date).toLocaleDateString()}
                    </span>
                  </div>
                  {challenge.end_date && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">End Date:</span>
                      <span className="font-medium">
                        {new Date(challenge.end_date).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex space-x-2">
                  <Button size="sm" variant="outline" className="flex-1 text-xs sm:text-sm">
                    View Details
                  </Button>
                  <Button size="sm" className="flex-1 text-xs sm:text-sm">
                    Manage
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Wellness Programs Overview - Responsive */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 hover:shadow-lg transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <Trophy className="text-blue-600" size={isMobile ? 18 : 20} />
              <span>Team Challenges</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4 sm:py-6">
              <div className="text-2xl sm:text-3xl mb-2 sm:mb-3">🏆</div>
              <p className="text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">
                Browse from 250+ pre-built wellness challenges designed by experts.
              </p>
              <Button 
                onClick={() => setShowTemplatesModal(true)}
                className="w-full sm:w-auto"
                size={isMobile ? 'sm' : 'md'}
              >
                Browse Challenge Library
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 hover:shadow-lg transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <Calendar className="text-green-600" size={isMobile ? 18 : 20} />
              <span>Group Coaching Sessions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4 sm:py-6">
              <div className="text-2xl sm:text-3xl mb-2 sm:mb-3">👥</div>
              <p className="text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">
                Schedule professional group wellness coaching sessions for your team.
              </p>
              <Button 
                onClick={() => setShowCoachingModal(true)}
                variant="outline"
                className="w-full sm:w-auto"
                size={isMobile ? 'sm' : 'md'}
              >
                Request Coaching Session
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200 hover:shadow-lg transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <Trophy className="text-purple-600" size={isMobile ? 18 : 20} />
              <span>Enterprise Services</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4 sm:py-6">
              <div className="text-2xl sm:text-3xl mb-2 sm:mb-3">🏆</div>
              <p className="text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">
                Premium enterprise wellness services including executive coaching and crisis intervention.
              </p>
              <Button 
                onClick={() => setShowEnterpriseModal(true)}
                variant="secondary"
                className="w-full sm:w-auto"
                size={isMobile ? 'sm' : 'md'}
              >
                Request Enterprise Services
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Challenge Templates Modal - Responsive */}
      <Modal
        isOpen={showTemplatesModal}
        onClose={() => setShowTemplatesModal(false)}
        title="Wellness Challenge Library"
        size="lg"
      >
        <div className="space-y-4 sm:space-y-6">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search challenges..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1).replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>

          {/* Templates Grid */}
          <div className="max-h-96 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {filteredTemplates.map((template) => (
                <Card key={template.id} className="hover:shadow-md transition-all duration-200">
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex items-start justify-between mb-2 sm:mb-3">
                      <div>
                        <h4 className="font-medium text-gray-900 text-sm sm:text-base">{template.title}</h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                            {template.category.replace('_', ' ')}
                          </span>
                          <span className="text-xs text-gray-500">{template.duration_days} days</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600 text-xs sm:text-sm mb-3">{template.description}</p>
                    <Button
                      onClick={() => createFromTemplate(template)}
                      size="sm"
                      className="w-full text-xs sm:text-sm"
                    >
                      Use This Template
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Create Challenge Modal - Responsive */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Custom Challenge"
        size="lg"
      >
        <div className="space-y-4 sm:space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Challenge Title *
            </label>
            <input
              type="text"
              value={newChallenge.title}
              onChange={(e) => setNewChallenge({ ...newChallenge, title: e.target.value })}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
              placeholder="e.g., 30-Day Mindfulness Challenge"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={newChallenge.description}
              onChange={(e) => setNewChallenge({ ...newChallenge, description: e.target.value })}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none text-sm sm:text-base"
              rows={4}
              placeholder="Describe the challenge goals and activities..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Challenge Type
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              {challengeTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setNewChallenge({ ...newChallenge, challenge_type: type.value })}
                  className={`p-3 sm:p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                    newChallenge.challenge_type === type.value
                      ? 'border-green-500 bg-gradient-to-r from-green-50 to-blue-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="text-lg sm:text-2xl">{type.icon}</div>
                    <div className="font-medium text-sm sm:text-base">{type.label}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={newChallenge.start_date}
                onChange={(e) => setNewChallenge({ ...newChallenge, start_date: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date (optional)
              </label>
              <input
                type="date"
                value={newChallenge.end_date}
                onChange={(e) => setNewChallenge({ ...newChallenge, end_date: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-2 sm:pt-4">
            <Button
              variant="outline"
              onClick={() => setShowCreateModal(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={createChallenge}
              disabled={!newChallenge.title.trim() || loading}
              className="w-full sm:w-auto"
            >
              {loading ? 'Creating...' : 'Create Challenge'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Group Coaching Modal - Responsive */}
      <Modal
        isOpen={showCoachingModal}
        onClose={() => setShowCoachingModal(false)}
        title="Request Group Coaching Session"
        size="lg"
      >
        <div className="space-y-4 sm:space-y-6">
          <div className="text-center mb-4 sm:mb-6">
            <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">👥</div>
            <p className="text-gray-600 text-sm sm:text-base">
              Our certified wellness coaches will design a custom session for your team.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session Type *
            </label>
            <select
              value={coachingForm.session_type}
              onChange={(e) => setCoachingForm({ ...coachingForm, session_type: e.target.value })}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
              required
            >
              {sessionTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Date
              </label>
              <input
                type="date"
                value={coachingForm.preferred_date}
                onChange={(e) => setCoachingForm({ ...coachingForm, preferred_date: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Time
              </label>
              <select
                value={coachingForm.preferred_time}
                onChange={(e) => setCoachingForm({ ...coachingForm, preferred_time: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
              >
                <option value="morning">Morning (9 AM - 12 PM)</option>
                <option value="afternoon">Afternoon (1 PM - 5 PM)</option>
                <option value="evening">Evening (6 PM - 8 PM)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Team Size *
              </label>
              <input
                type="number"
                value={coachingForm.team_size}
                onChange={(e) => setCoachingForm({ ...coachingForm, team_size: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
                placeholder="Number of participants"
                min="1"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department
              </label>
              <input
                type="text"
                value={coachingForm.department}
                onChange={(e) => setCoachingForm({ ...coachingForm, department: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
                placeholder="e.g., Engineering, Sales"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Specific Goals
            </label>
            <textarea
              value={coachingForm.specific_goals}
              onChange={(e) => setCoachingForm({ ...coachingForm, specific_goals: e.target.value })}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none text-sm sm:text-base"
              rows={3}
              placeholder="What specific outcomes do you want from this session?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes
            </label>
            <textarea
              value={coachingForm.additional_notes}
              onChange={(e) => setCoachingForm({ ...coachingForm, additional_notes: e.target.value })}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none text-sm sm:text-base"
              rows={3}
              placeholder="Any additional information or special requirements..."
            />
          </div>

          <div className="bg-gradient-to-r from-green-50 to-blue-50 p-3 sm:p-4 rounded-lg border border-green-200">
            <h4 className="font-medium text-green-900 mb-2 text-sm sm:text-base">What happens next?</h4>
            <ul className="text-xs sm:text-sm text-green-800 space-y-1">
              <li>• Our wellness team will review your request within 24 hours</li>
              <li>• We'll contact you to discuss session details and scheduling</li>
              <li>• A certified coach will be assigned to your team</li>
              <li>• Custom session materials will be prepared for your goals</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-2 sm:pt-4">
            <Button
              variant="outline"
              onClick={() => setShowCoachingModal(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={submitCoachingRequest}
              disabled={!coachingForm.team_size || loading}
              className="w-full sm:w-auto flex items-center justify-center space-x-2"
            >
              <Send size={16} />
              <span>{loading ? 'Submitting...' : 'Submit Request'}</span>
            </Button>
          </div>
        </div>
      </Modal>

      {/* Enterprise Services Modal - Responsive */}
      <Modal
        isOpen={showEnterpriseModal}
        onClose={() => setShowEnterpriseModal(false)}
        title="Request Enterprise Services"
        size="lg"
      >
        <div className="space-y-4 sm:space-y-6">
          <div className="text-center mb-4 sm:mb-6">
            <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">🏆</div>
            <p className="text-gray-600 text-sm sm:text-base">
              Access premium enterprise wellness services designed for leadership teams and large organizations.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Service Type *
            </label>
            <select
              value={enterpriseForm.service_type}
              onChange={(e) => setEnterpriseForm({ ...enterpriseForm, service_type: e.target.value })}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
              required
            >
              <option value="">Select a service</option>
              {enterpriseServices.map(service => (
                <option key={service.value} value={service.value}>{service.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Team Size *
              </label>
              <input
                type="number"
                value={enterpriseForm.team_size}
                onChange={(e) => setEnterpriseForm({ ...enterpriseForm, team_size: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
                placeholder="Number of participants"
                min="1"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration
              </label>
              <select
                value={enterpriseForm.duration_months}
                onChange={(e) => setEnterpriseForm({ ...enterpriseForm, duration_months: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
              >
                <option value="1">1 month</option>
                <option value="3">3 months</option>
                <option value="6">6 months</option>
                <option value="12">12 months</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Person *
              </label>
              <input
                type="text"
                value={enterpriseForm.contact_person}
                onChange={(e) => setEnterpriseForm({ ...enterpriseForm, contact_person: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
                placeholder="Your full name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={enterpriseForm.phone}
                onChange={(e) => setEnterpriseForm({ ...enterpriseForm, phone: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Budget Range
            </label>
            <select
              value={enterpriseForm.budget_range}
              onChange={(e) => setEnterpriseForm({ ...enterpriseForm, budget_range: e.target.value })}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
            >
              <option value="">Select budget range</option>
              <option value="5000-10000">$5,000 - $10,000</option>
              <option value="10000-25000">$10,000 - $25,000</option>
              <option value="25000-50000">$25,000 - $50,000</option>
              <option value="50000+">$50,000+</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Specific Needs
            </label>
            <textarea
              value={enterpriseForm.specific_needs}
              onChange={(e) => setEnterpriseForm({ ...enterpriseForm, specific_needs: e.target.value })}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm sm:text-base"
              rows={3}
              placeholder="What specific wellness challenges is your organization facing?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes
            </label>
            <textarea
              value={enterpriseForm.additional_notes}
              onChange={(e) => setEnterpriseForm({ ...enterpriseForm, additional_notes: e.target.value })}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm sm:text-base"
              rows={3}
              placeholder="Any additional information or special requirements..."
            />
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-3 sm:p-4 rounded-lg border border-purple-200">
            <h4 className="font-medium text-purple-900 mb-2 text-sm sm:text-base">Enterprise Services Include:</h4>
            <ul className="text-xs sm:text-sm text-purple-800 space-y-1">
              <li>• Dedicated wellness program manager</li>
              <li>• Custom wellness strategy development</li>
              <li>• Executive and leadership coaching</li>
              <li>• Crisis intervention and support systems</li>
              <li>• Advanced analytics and ROI reporting</li>
              <li>• 24/7 priority support</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-2 sm:pt-4">
            <Button
              variant="outline"
              onClick={() => setShowEnterpriseModal(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={submitEnterpriseRequest}
              disabled={!enterpriseForm.service_type || !enterpriseForm.team_size || loading}
              className="w-full sm:w-auto flex items-center justify-center space-x-2"
            >
              <Send size={16} />
              <span>{loading ? 'Submitting...' : 'Submit Request'}</span>
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};