import React, { useState } from 'react';
import { Building2, Users, BarChart3, Target, Settings, ArrowLeft } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { EmployeeManagementPanel } from './EmployeeManagementPanel';
import { TeamAnalyticsDashboard } from './TeamAnalyticsDashboard';
import { CorporateWellnessHub } from './CorporateWellnessHub';
import { useCompany } from '../../hooks/useCompany';
import { useAuth } from '../../hooks/useAuth';

interface CompanyDashboardProps {
  onBackToIndividual: () => void;
}

export const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ onBackToIndividual }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { company, employees, isCompanyAdmin, loading, createCompany, refetch } = useCompany();
  const { user } = useAuth();

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  React.useEffect(() => {
    // Auto-refresh company data when component mounts
    if (user && !loading) {
      refetch();
    }
  }, [user]);
  const handleCreateCompany = async () => {
    if (!companyName.trim()) return;
    
    setError(null);
    setCreating(true);
    try {
      const { data, error } = await createCompany(companyName.trim(), 'small_team');
      
      if (error) {
        setError('Error creating company: ' + error.message);
      } else {
        setShowCreateModal(false);
        setCompanyName('');
        setError(null);
        // Refresh company data instead of full page reload
        await refetch();
      }
    } catch (error) {
      console.error('Error creating company:', error);
      setError('Failed to create company. Please try again.');
    } finally {
      setCreating(false);
    }
  };
  const tabs = [
    { id: 'overview', label: 'Overview', icon: Building2 },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'wellness', label: 'Wellness Hub', icon: Target }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-700">Loading your company dashboard...</p>
          <p className="text-sm text-gray-500 mt-2">This may take a moment...</p>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 px-4 py-8">
        <Card className="bg-gradient-to-r from-blue-50 via-green-50 to-teal-50 border-blue-200 shadow-xl">
          <CardContent className="text-center py-12">
            <div className="text-5xl mb-6">🏢</div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-4">
              Company Wellness Dashboard
            </h1>
            <p className="text-xl text-gray-700 mb-8 max-w-3xl mx-auto">
              Transform your workplace culture with comprehensive wellness management. Track team engagement, monitor mental health trends, and drive organizational wellbeing with data-driven insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                className="px-8 bg-gradient-to-r from-blue-600 to-green-600"
                onClick={() => setShowCreateModal(true)}
              >
                Create Company Account
              </Button>
              <Button 
                variant="outline"
                size="lg"
                onClick={onBackToIndividual}
                className="px-8"
              >
                <ArrowLeft size={20} className="mr-2" />
                Back to Individual
              </Button>
            </div>
          </CardContent>
        </Card>
        
        {/* Features Preview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
            <CardContent className="text-center py-8">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Team Analytics</h3>
              <p className="text-sm text-gray-600">Real-time wellness metrics and engagement tracking</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <CardContent className="text-center py-8">
              <div className="text-4xl mb-4">👥</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Employee Management</h3>
              <p className="text-sm text-gray-600">Add team members and track their wellness journey</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
            <CardContent className="text-center py-8">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Wellness Programs</h3>
              <p className="text-sm text-gray-600">250+ challenges and professional coaching</p>
            </CardContent>
          </Card>
        </div>
        {/* Create Company Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create Your Company"
          size="md"
        >
          <div className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}
            
            <div className="text-center">
              <div className="text-4xl mb-4">🏢</div>
              <p className="text-gray-600">
                Set up your company wellness dashboard to manage your team's mental health and wellbeing.
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Name *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your company name"
                required
                autoFocus
              />
            </div>
            
            <div className="bg-gradient-to-r from-blue-50 to-green-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">What you'll get:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Real-time employee wellness analytics</li>
                <li>• Team mood tracking and engagement insights</li>
                <li>• 250+ pre-built wellness challenges</li>
                <li>• Group coaching session booking</li>
                <li>• Employee invitation and management system</li>
              </ul>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3">
              <Button
                variant="outline"
                onClick={() => setShowCreateModal(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateCompany}
                disabled={!companyName.trim() || creating}
                className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-green-600"
              >
                {creating ? 'Creating...' : 'Create Company'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 via-green-50 to-teal-50 border-blue-200 shadow-lg">
        <CardContent className="py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl flex items-center justify-center">
                <Building2 size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-green-700 bg-clip-text text-transparent">
                  {company.name}
                </h1>
                <p className="text-gray-600">
                  {isCompanyAdmin ? 'Company Administrator' : 'Team Member'} • {employees.length} employees
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={onBackToIndividual}
              className="flex items-center space-x-2"
            >
              <ArrowLeft size={16} />
              <span>Individual Mode</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-white rounded-lg p-1 shadow-md border border-blue-100 overflow-x-auto">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center space-x-1 sm:space-x-2 py-2 sm:py-3 px-2 sm:px-4 rounded-md transition-all duration-200 whitespace-nowrap min-w-0 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-blue-50'
              }`}
            >
              <IconComponent size={isMobile ? 14 : 16} />
              <span className="font-medium text-xs sm:text-sm">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="min-h-[500px]">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Stats */}
            <div className="lg:col-span-2 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Card className="text-center bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
                  <CardContent className="py-4">
                    <div className="text-2xl font-bold text-blue-600">{employees.length}</div>
                    <div className="text-sm text-gray-600">Total Employees</div>
                  </CardContent>
                </Card>
                <Card className="text-center bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                  <CardContent className="py-4">
                    <div className="text-2xl font-bold text-green-600">
                      {employees.filter(e => e.status === 'active').length}
                    </div>
                    <div className="text-sm text-gray-600">Active</div>
                  </CardContent>
                </Card>
                <Card className="text-center bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
                  <CardContent className="py-4">
                    <div className="text-2xl font-bold text-orange-600">85%</div>
                    <div className="text-sm text-gray-600">Engagement</div>
                  </CardContent>
                </Card>
                <Card className="text-center bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
                  <CardContent className="py-4">
                    <div className="text-2xl font-bold text-purple-600">4.2</div>
                    <div className="text-sm text-gray-600">Avg Mood</div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="text-blue-600" size={20} />
                    <span>Team Wellness Overview</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <div className="text-4xl mb-4">📊</div>
                    <p className="text-gray-600 mb-4">
                      Your team wellness analytics will appear here once employees start sharing their data.
                    </p>
                    <Button onClick={() => setActiveTab('analytics')}>
                      View Detailed Analytics
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Company Info */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Company Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm font-medium text-gray-700">Plan Type:</span>
                      <p className="text-gray-900 capitalize">{company.plan_type.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-700">Employee Limit:</span>
                      <p className="text-gray-900">{company.employee_limit}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-700">Created:</span>
                      <p className="text-gray-900">
                        {new Date(company.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setActiveTab('employees')}
                    >
                      <Users size={16} className="mr-2" />
                      Manage Employees
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setActiveTab('wellness')}
                    >
                      <Target size={16} className="mr-2" />
                      Wellness Programs
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setActiveTab('analytics')}
                    >
                      <BarChart3 size={16} className="mr-2" />
                      View Analytics
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'employees' && (
          <EmployeeManagementPanel company={company} />
        )}

        {activeTab === 'analytics' && (
          <TeamAnalyticsDashboard companyId={company.id} />
        )}

        {activeTab === 'wellness' && (
          <CorporateWellnessHub company={company} />
        )}
      </div>
    </div>
  );
};