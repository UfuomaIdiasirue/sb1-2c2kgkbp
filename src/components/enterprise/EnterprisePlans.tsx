import React, { useState } from 'react';
import { Building2, Users, Calendar, Target, CheckCircle, ArrowRight, Shield, TrendingUp, Award, Globe, Star, Zap } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';

export const EnterprisePlans: React.FC = () => {
  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    employeeCount: '',
    planDurationMonths: '12',
    goals: [] as string[],
    additionalNotes: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const goalOptions = [
    'Reduce employee stress and burnout',
    'Improve workplace mental health culture',
    'Increase employee engagement and retention',
    'Provide accessible mental health resources',
    'Support work-life balance initiatives',
    'Enhance team resilience and productivity',
    'Create psychologically safe work environments',
    'Reduce healthcare costs related to mental health'
  ];

  const planDurations = [
    { value: '3', label: '3 months - Pilot Program' },
    { value: '6', label: '6 months - Short-term Initiative' },
    { value: '12', label: '12 months - Annual Program' },
    { value: '24', label: '24 months - Long-term Partnership' }
  ];

  const handleGoalToggle = (goal: string) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.includes(goal)
        ? prev.goals.filter(g => g !== goal)
        : [...prev.goals, goal]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('enterprise_plans')
        .insert({
          company_name: formData.companyName,
          contact_person: formData.contactPerson,
          email: formData.email,
          employee_count: parseInt(formData.employeeCount),
          plan_duration_months: parseInt(formData.planDurationMonths),
          goals: formData.goals,
          additional_notes: formData.additionalNotes
        });

      if (error) throw error;
      
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting enterprise plan request:', error);
      alert('There was an error submitting your request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { number: '87%', label: 'Reduction in stress-related absences', icon: TrendingUp },
    { number: '4.2x', label: 'ROI on mental health investments', icon: Award },
    { number: '92%', label: 'Employee satisfaction increase', icon: Star },
    { number: '500+', label: 'Companies trust our platform', icon: Globe }
  ];

  const features = [
    {
      icon: Shield,
      title: 'Enterprise-Grade Security',
      description: 'Bank-level security with advanced encryption, secure data centers, and comprehensive privacy controls'
    },
    {
      icon: Users,
      title: 'Scalable Team Management',
      description: 'Comprehensive admin dashboard with team insights, usage analytics, and customizable wellness programs'
    },
    {
      icon: Zap,
      title: 'Seamless Integration',
      description: 'Easy integration with existing HR systems, Slack, Microsoft Teams, and popular workplace tools'
    },
    {
      icon: TrendingUp,
      title: 'Advanced Analytics',
      description: 'Real-time wellness metrics, engagement tracking, and detailed ROI reporting for leadership teams'
    }
  ];

  if (submitted) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <div className="bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50 rounded-2xl p-12 border border-emerald-200 shadow-2xl">
          <div className="text-8xl mb-6 animate-bounce">🎉</div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 via-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
            Welcome to the Future of Workplace Wellness!
          </h2>
          <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto leading-relaxed">
            Thank you for choosing <strong className="text-purple-700">{formData.companyName}</strong> to prioritize mental health. 
            Our enterprise team will craft a personalized wellness strategy and contact you within 24 hours.
          </p>
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 border border-emerald-100 shadow-lg">
            <div className="flex items-center justify-center space-x-4 text-emerald-700">
              <CheckCircle size={24} />
              <p className="font-semibold">
                Next Steps: Our wellness architects will reach out to <strong>{formData.email}</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-16">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-blue-900 rounded-3xl shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
        <div className="relative px-8 py-16 md:px-16 md:py-24 text-center">
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-full px-6 py-2 mb-8 border border-white/20">
            <Award className="text-yellow-400" size={20} />
            <span className="text-white font-medium">Trusted by Companies & Startups Worldwide</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 leading-tight">
            Transform Your
            <span className="block bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Workplace Culture
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-blue-100 mb-12 max-w-4xl mx-auto leading-relaxed">
            Empower your workforce with cutting-edge mental wellness technology. 
            Reduce burnout by 87%, increase productivity by 4.2x, and build a thriving workplace culture.
          </p>
          
          <div className="flex flex-wrap justify-center gap-6">
            <Button 
              size="lg" 
              className="px-8 py-4 text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-2xl"
              onClick={() => setShowForm(true)}
            >
              Get Started
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <Card key={index} className="text-center bg-gradient-to-br from-white to-blue-50/50 border-blue-200 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="py-8">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <IconComponent size={32} className="text-white" />
                </div>
                <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                  {stat.number}
                </div>
                <div className="text-sm text-gray-600 font-medium">{stat.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Features Section */}
      <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-3xl p-8 md:p-16 shadow-xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 to-blue-900 bg-clip-text text-transparent mb-6">
            Enterprise-Grade Wellness Platform
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Built for scale, designed for impact. Our platform delivers measurable results 
            while maintaining the highest standards of security and compliance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <Card key={index} className="bg-white/80 backdrop-blur-sm border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-8">
                  <div className="flex items-start space-x-4">
                    <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                      <IconComponent size={28} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                      <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Social Proof */}
      <div className="text-center bg-gradient-to-r from-purple-50 to-blue-50 rounded-3xl p-8 md:p-16 shadow-xl">
        <h3 className="text-3xl font-bold text-gray-900 mb-8">Trusted by companies worldwide</h3>
        <p className="text-lg text-gray-600 mb-8">Supporting mental wellness across innovative organizations. After filling out the form, you'll have a wellness program officer attached to you, and the price is custom based on your specific needs and requirements.</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 opacity-60">
          {['Perplexity Business Fellowship', 'Plug in Ventures', 'LvlUp Ventures', 'Emerging Startups'].map((company, index) => (
            <div key={index} className="text-2xl font-bold text-gray-400">
              {company}
            </div>
          ))}
        </div>
      </div>

      {/* Request Form */}
      <Card className={`shadow-2xl border-purple-200 bg-gradient-to-br from-white to-purple-50/30 ${showForm ? 'ring-4 ring-purple-300 ring-opacity-50' : ''}`}>
        <CardHeader className="text-center pb-8">
          {showForm && (
            <div className="inline-flex items-center space-x-2 bg-purple-100 rounded-full px-4 py-2 mb-4">
              <CheckCircle className="text-purple-600" size={16} />
              <span className="text-purple-700 font-medium text-sm">Ready to get started? Fill out the form below!</span>
            </div>
          )}
          <CardTitle className="text-3xl md:text-4xl mb-4">
            Ready to Transform Your Workplace?
          </CardTitle>
          <p className="text-xl text-purple-600 max-w-2xl mx-auto">
            Get a personalized wellness strategy designed specifically for your organization's unique needs and culture.
          </p>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <Building2 size={18} className="inline mr-2" />
                  Company Name *
                </label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className="w-full p-4 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm text-lg"
                  placeholder="Your company name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Contact Person *
                </label>
                <input
                  type="text"
                  value={formData.contactPerson}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  className="w-full p-4 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm text-lg"
                  placeholder="Your full name"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-4 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm text-lg"
                  placeholder="your.email@company.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <Users size={18} className="inline mr-2" />
                  Number of Employees *
                </label>
                <input
                  type="number"
                  value={formData.employeeCount}
                  onChange={(e) => setFormData({ ...formData, employeeCount: e.target.value })}
                  className="w-full p-4 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm text-lg"
                  placeholder="e.g., 50"
                  min="1"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                <Calendar size={18} className="inline mr-2" />
                Plan Duration *
              </label>
              <select
                value={formData.planDurationMonths}
                onChange={(e) => setFormData({ ...formData, planDurationMonths: e.target.value })}
                className="w-full p-4 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm text-lg"
                required
              >
                {planDurations.map((duration) => (
                  <option key={duration.value} value={duration.value}>
                    {duration.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-4">
                <Target size={18} className="inline mr-2" />
                What do you want to achieve? (Select all that apply)
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {goalOptions.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => handleGoalToggle(goal)}
                    className={`p-4 text-left rounded-xl border-2 transition-all duration-300 ${
                      formData.goals.includes(goal)
                        ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700 shadow-lg scale-105'
                        : 'border-purple-200 hover:border-purple-300 hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{goal}</span>
                      {formData.goals.includes(goal) && (
                        <CheckCircle size={20} className="text-purple-500" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Additional Notes
              </label>
              <textarea
                value={formData.additionalNotes}
                onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                className="w-full p-4 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none bg-white/80 backdrop-blur-sm text-lg"
                rows={4}
                placeholder="Tell us about your specific challenges, current wellness initiatives, or any questions you have..."
              />
            </div>

            <div className="text-center">
              <Button
                type="submit"
                disabled={loading || !formData.companyName || !formData.contactPerson || !formData.email || !formData.employeeCount}
                size="lg"
                className="px-12 py-4 text-lg flex items-center space-x-3 mx-auto shadow-2xl"
              >
                {loading && <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>}
                <span>{loading ? 'Creating Your Custom Plan...' : 'Get Your Custom Wellness Strategy'}</span>
                {!loading && <ArrowRight size={20} />}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Demo Modal */}
      {showDemo && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-black bg-opacity-75" onClick={() => setShowDemo(false)} />
          <div className="flex min-h-screen items-center justify-center p-4">
            <Card className="relative w-full max-w-4xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl">Enterprise Platform Demo</CardTitle>
                  <Button variant="ghost" onClick={() => setShowDemo(false)}>✕</Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="aspect-video bg-gradient-to-br from-slate-900 to-blue-900 rounded-xl overflow-hidden border-2 border-purple-200 shadow-xl flex items-center justify-center">
                  <div className="text-center text-white p-8">
                    <div className="text-5xl mb-6">🚀</div>
                    <h3 className="text-2xl font-bold mb-4">Transform Your Workplace</h3>
                    <p className="text-lg mb-6">Our team will walk you through a personalized demo of the Bestieconnect Enterprise platform.</p>
                    <Button 
                      size="lg" 
                      onClick={() => {
                        setShowDemo(false);
                        setShowForm(true);
                      }}
                      className="bg-white text-blue-900 hover:bg-blue-50"
                    >
                      Get Started
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-purple-200">
                    <div className="text-3xl mb-3">📊</div>
                    <h4 className="font-semibold text-gray-800 mb-2">Admin Dashboard</h4>
                    <p className="text-sm text-gray-600">Real-time analytics and team insights</p>
                  </div>
                  <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border border-purple-200">
                    <div className="text-3xl mb-3">💚</div>
                    <h4 className="font-semibold text-gray-800 mb-2">Employee Experience</h4>
                    <p className="text-sm text-gray-600">Personalized wellness journey</p>
                  </div>
                  <div className="text-center p-6 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border border-purple-200">
                    <div className="text-3xl mb-3">🔒</div>
                    <h4 className="font-semibold text-gray-800 mb-2">Security & Privacy</h4>
                    <p className="text-sm text-gray-600">Enterprise-grade protection</p>
                  </div>
                </div>
                
                <div className="text-center">
                  <p className="text-gray-600 mb-4">Ready to transform your organization?</p>
                  <Button onClick={() => {setShowDemo(false); setShowForm(true);}} size="lg" className="px-8">Get Started</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};