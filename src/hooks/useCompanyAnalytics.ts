import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

interface MoodAnalytics {
  company_id: string;
  company_name: string;
  mood_date: string;
  total_checkins: number;
  average_mood_score: number;
}

interface ActivityAnalytics {
  company_id: string;
  company_name: string;
  user_id: string;
  employee_name: string;
  mood_checkins: number;
  gratitude_entries: number;
  selfcare_activities: number;
  total_activities: number;
}

interface WellnessOverview {
  company_id: string;
  company_name: string;
  total_employees: number;
  active_employees: number;
  employees_sharing_mood: number;
  employees_sharing_activity: number;
  average_company_mood: number;
  total_mood_checkins_week: number;
}

export const useCompanyAnalytics = (companyId: string | null) => {
  const [moodAnalytics, setMoodAnalytics] = useState<MoodAnalytics[]>([]);
  const [activityAnalytics, setActivityAnalytics] = useState<ActivityAnalytics[]>([]);
  const [wellnessOverview, setWellnessOverview] = useState<WellnessOverview | null>(null);
  const [loading, setLoading] = useState(true);
  
  const { user } = useAuth();

  useEffect(() => {
    if (user && companyId) {
      fetchAnalytics();
    } else {
      resetData();
    }
  }, [user, companyId]);

  const resetData = () => {
    setMoodAnalytics([]);
    setActivityAnalytics([]);
    setWellnessOverview(null);
    setLoading(false);
  };

  const fetchAnalytics = async () => {
    if (!user || !companyId) return;

    try {
      setLoading(true);

      const [moodData, activityData, overviewData] = await Promise.all([
        supabase
          .from('company_mood_analytics')
          .select('*')
          .eq('company_id', companyId)
          .order('mood_date', { ascending: false })
          .limit(30),
        supabase
          .from('company_activity_analytics')
          .select('*')
          .eq('company_id', companyId),
        supabase
          .from('company_wellness_overview')
          .select('*')
          .eq('company_id', companyId)
          .single()
      ]);

      if (moodData.error) throw moodData.error;
      if (activityData.error) throw activityData.error;
      if (overviewData.error && overviewData.error.code !== 'PGRST116') {
        throw overviewData.error;
      }

      setMoodAnalytics(moodData.data || []);
      setActivityAnalytics(activityData.data || []);
      setWellnessOverview(overviewData.data);
    } catch (error) {
      console.error('Error fetching company analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEngagementMetrics = () => {
    if (!wellnessOverview) return null;

    const engagementRate = wellnessOverview.active_employees > 0 
      ? (wellnessOverview.employees_sharing_mood / wellnessOverview.active_employees) * 100 
      : 0;

    const moodTrend = moodAnalytics.length >= 2 
      ? moodAnalytics[0].average_mood_score - moodAnalytics[1].average_mood_score 
      : 0;

    return {
      engagementRate: Math.round(engagementRate),
      moodTrend: Math.round(moodTrend * 100) / 100,
      totalActivities: activityAnalytics.reduce((sum, emp) => sum + emp.total_activities, 0),
      averageMood: wellnessOverview.average_company_mood || 0
    };
  };

  const getBurnoutRiskEmployees = () => {
    // Identify employees with low activity and potentially concerning patterns
    return activityAnalytics.filter(emp => {
      const lowActivity = emp.total_activities < 2; // Less than 2 activities per week
      return lowActivity;
    });
  };

  const getDepartmentInsights = () => {
    // Group activity data by department if available
    const departmentGroups: Record<string, ActivityAnalytics[]> = {};
    
    activityAnalytics.forEach(emp => {
      // For now, we'll use a placeholder since department isn't in the view
      // This would be enhanced when department data is properly integrated
      const dept = 'General';
      if (!departmentGroups[dept]) {
        departmentGroups[dept] = [];
      }
      departmentGroups[dept].push(emp);
    });

    return Object.entries(departmentGroups).map(([department, employees]) => ({
      department,
      employeeCount: employees.length,
      averageActivities: employees.reduce((sum, emp) => sum + emp.total_activities, 0) / employees.length,
      totalActivities: employees.reduce((sum, emp) => sum + emp.total_activities, 0)
    }));
  };

  return {
    moodAnalytics,
    activityAnalytics,
    wellnessOverview,
    loading,
    getEngagementMetrics,
    getBurnoutRiskEmployees,
    getDepartmentInsights,
    refetch: fetchAnalytics
  };
};