import { useState, useEffect, lazy, Suspense } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { AuthForm } from './components/auth/AuthForm';
import { OnboardingAssessment } from './components/assessment/OnboardingAssessment';

// Lazy load components to reduce initial bundle size
const Dashboard = lazy(() => import('./components/dashboard/Dashboard').then(module => ({ default: module.Dashboard })));
const MoodTracker = lazy(() => import('./components/mood/MoodTracker').then(module => ({ default: module.MoodTracker })));
const VentSpace = lazy(() => import('./components/vent/VentSpace').then(module => ({ default: module.VentSpace })));
const GratitudeJournal = lazy(() => import('./components/gratitude/GratitudeJournal').then(module => ({ default: module.GratitudeJournal })));
const AIInsights = lazy(() => import('./components/insights/AIInsights').then(module => ({ default: module.AIInsights })));
const CrisisSupport = lazy(() => import('./components/crisis/CrisisSupport').then(module => ({ default: module.CrisisSupport })));
const SelfCareSpinner = lazy(() => import('./components/selfcare/SelfCareSpinner').then(module => ({ default: module.SelfCareSpinner })));
const DailyAffirmations = lazy(() => import('./components/affirmations/DailyAffirmations').then(module => ({ default: module.DailyAffirmations })));
const ProgressTracker = lazy(() => import('./components/progress/ProgressTracker').then(module => ({ default: module.ProgressTracker })));
const Profile = lazy(() => import('./components/profile/Profile').then(module => ({ default: module.Profile })));
const EnterprisePlans = lazy(() => import('./components/enterprise/EnterprisePlans').then(module => ({ default: module.EnterprisePlans })));
const DailySuggestions = lazy(() => import('./components/suggestions/DailySuggestions').then(module => ({ default: module.DailySuggestions })));
const AddictionRecovery = lazy(() => import('./components/addiction/AddictionRecovery').then(module => ({ default: module.AddictionRecovery })));
const Contact = lazy(() => import('./components/contact/Contact').then(module => ({ default: module.Contact })));
const QuestManager = lazy(() => import('./components/quests/QuestManager').then(module => ({ default: module.QuestManager })));
const WellnessBuddy = lazy(() => import('./components/buddy/WellnessBuddy').then(module => ({ default: module.WellnessBuddy })));
const TherapistBooking = lazy(() => import('./components/therapist/TherapistBooking').then(module => ({ default: module.TherapistBooking })));
const CompanyDashboard = lazy(() => import('./components/company/CompanyDashboard').then(module => ({ default: module.CompanyDashboard })));
const CompanyRequestsHistory = lazy(() => import('./components/company/CompanyRequestsHistory').then(module => ({ default: module.CompanyRequestsHistory })));

import { useAuth } from './hooks/useAuth';
import { useProfile } from './hooks/useProfile';
import { useCompany } from './hooks/useCompany';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hasCompletedAssessment, setHasCompletedAssessment] = useState<boolean | null>(null);
  const [accountMode, setAccountMode] = useState<'individual' | 'company'>('individual');
  
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading, checkAssessmentCompleted } = useProfile();
  const { company, isCompanyAdmin, isCompanyEmployee, loading: companyLoading } = useCompany();

  useEffect(() => {
    if (user && !profileLoading) {
      checkAssessmentStatus();
    }
  }, [user, profileLoading, isCompanyAdmin]);

  // Check if user has company access
  const hasCompanyAccess = isCompanyAdmin || isCompanyEmployee;
  const checkAssessmentStatus = async () => {
    const completed = await checkAssessmentCompleted();
    setHasCompletedAssessment(completed);
  };

  const handleAssessmentComplete = () => {
    setHasCompletedAssessment(true);
  };

  const handleAuthSuccess = () => {
  };

  const handleAccountModeChange = (mode: 'individual' | 'company') => {
    setAccountMode(mode);
    // Reset to dashboard when switching modes
    setCurrentView('dashboard');
  };

  const renderCurrentView = () => {
    // If in company mode, render company dashboard
    if (accountMode === 'company') {
      return (
        <Suspense fallback={
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-blue-700">Loading company dashboard...</p>
            </div>
          </div>
        }>
          <CompanyDashboard onBackToIndividual={() => setAccountMode('individual')} />
        </Suspense>
      );
    }

    // Individual mode - existing functionality
    switch (currentView) {
      case 'dashboard':
        return <Dashboard user={profile} onViewChange={setCurrentView} />;
      case 'insights':
        return <AIInsights />;
      case 'crisis':
        return <CrisisSupport />;
      case 'mood':
        return <MoodTracker />;
      case 'vent':
        return <VentSpace />;
      case 'gratitude':
        return <GratitudeJournal />;
      case 'selfcare':
        return <SelfCareSpinner />;
      case 'affirmations':
        return <DailyAffirmations />;
      case 'progress':
        return <ProgressTracker />;
      case 'profile':
        return <Profile user={profile} />;
      case 'suggestions':
        return <DailySuggestions />;
      case 'addiction':
        return <AddictionRecovery />;
      case 'enterprise':
        return <EnterprisePlans />;
      case 'contact':
        return <Contact />;
      case 'quests':
        return <QuestManager />;
      case 'buddy':
        return <WellnessBuddy />;
      case 'therapist':
        return <TherapistBooking />;
      case 'company-requests':
        return <CompanyRequestsHistory />;
      case 'auth':
        return <AuthForm onSuccess={handleAuthSuccess} />;
      default:
        return <Dashboard user={profile} onViewChange={setCurrentView} />;
    }
  };

  if (authLoading || companyLoading || (user && hasCompletedAssessment === null)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-purple-700">Loading your wellness space...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm onSuccess={handleAuthSuccess} />;
  }

  if (!hasCompletedAssessment) {
    return <OnboardingAssessment onComplete={handleAssessmentComplete} />;
  }

  // Add responsive classes and optimize layout
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 overflow-x-hidden">
      <Header
        onMenuClick={() => setSidebarOpen(true)}
        profile={profile}
        accountMode={accountMode}
        onAccountModeChange={handleAccountModeChange}
        hasCompanyAccess={hasCompanyAccess}
      />
      
      <div className="flex min-h-[calc(100vh-4rem)]">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          currentView={currentView}
          onViewChange={setCurrentView}
          accountMode={accountMode}
          onAccountModeChange={setAccountMode}
          hasCompanyAccess={hasCompanyAccess}
        />
        
        <main className="flex-1 p-2 sm:p-4 md:p-6 lg:p-8 backdrop-blur-sm overflow-y-auto">
          <div className="max-w-7xl mx-auto w-full">
            <Suspense fallback={
              <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-purple-700">Loading...</p>
                </div>
              </div>
            }>
              {renderCurrentView()}
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;