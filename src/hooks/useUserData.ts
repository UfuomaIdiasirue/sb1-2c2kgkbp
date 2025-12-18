import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

interface UserData {
  moodCheckins: any[];
  ventEntries: any[];
  gratitudeEntries: any[];
  selfCareActivities: any[];
  addictionRecoveryPlans: any[];
}

export const useUserData = () => {
  const [userData, setUserData] = useState<UserData>({
    moodCheckins: [],
    ventEntries: [],
    gratitudeEntries: [],
    selfCareActivities: [],
    addictionRecoveryPlans: [],
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Memoize data to prevent unnecessary re-renders
  const [memoizedData, setMemoizedData] = useState<{
    timestamp: number;
    data: UserData;
  } | null>(null);

  useEffect(() => {
    if (user) {
      // Check if we have memoized data that's less than 5 minutes old
      if (memoizedData && (Date.now() - memoizedData.timestamp < 5 * 60 * 1000)) {
        setUserData(memoizedData.data);
        setLoading(false);
      } else {
        fetchUserData();
      }
    }
    else resetData();
  }, [user]);

  const resetData = () => {
    setUserData({
      moodCheckins: [],
      ventEntries: [],
      gratitudeEntries: [],
      selfCareActivities: [],
      addictionRecoveryPlans: [],
    });
    setLoading(false);
  };

  const fetchUserData = async () => {
    if (!user) return;

    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weekAgoStr = weekAgo.toISOString();

    try {
      setLoading(true);
      
      // Fetch only recent data for better performance
      const moodData = await supabase.from('mood_checkins')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);
        
      const ventData = await supabase.from('vent_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);
        
      const gratitudeData = await supabase.from('gratitude_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);
        
      const selfCareData = await supabase.from('self_care_activities')
        .select('*')
        .eq('user_id', user.id)
        .eq('completed', true)
        .order('created_at', { ascending: false })
        .limit(5);
        
      const addictionData = await supabase.from('addiction_recovery_plans')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3);

      setUserData({
        moodCheckins: moodData.data || [],
        ventEntries: ventData.data || [],
        gratitudeEntries: gratitudeData.data || [],
        selfCareActivities: selfCareData.data || [],
        addictionRecoveryPlans: addictionData.data || [],
      });
      
      // Memoize the data with a timestamp
      setMemoizedData({
        timestamp: Date.now(),
        data: {
          moodCheckins: moodData.data || [],
          ventEntries: ventData.data || [],
          gratitudeEntries: gratitudeData.data || [],
          selfCareActivities: selfCareData.data || [],
          addictionRecoveryPlans: addictionData.data || [],
        }
      });
    } catch (error) {
      console.error('Error fetching user data:', error);
      resetData();
    } finally {
      setLoading(false);
    }
  };

  const addItem = (type: keyof UserData, item: any) => {
    setUserData(prev => ({
      ...prev,
      [type]: [item, ...prev[type].slice(0, 9)] // Limit array size to prevent memory issues
    }));
    
    // Update memoized data
    if (memoizedData) {
      setMemoizedData({
        timestamp: Date.now(),
        data: {
          ...memoizedData.data,
          [type]: [item, ...memoizedData.data[type].slice(0, 9)]
        }
      });
    }
  };

  const getInsights = () => {
    const { moodCheckins, ventEntries, gratitudeEntries, selfCareActivities, addictionRecoveryPlans } = userData;
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const todayStr = new Date().toDateString();
    
    // Simplified streak calculation
    // Just count recent activities up to 7
    const recentCount = [...moodCheckins, ...ventEntries, ...gratitudeEntries]
      .filter(item => new Date(item.created_at) >= weekAgo)
      .length;
    const streak = Math.min(recentCount, 7);

    return {
      streak,
      todaysMood: moodCheckins.find(m => new Date(m.created_at).toDateString() === todayStr)?.mood_emoji || null,
      weeklyGratitudeCount: gratitudeEntries.filter(e => new Date(e.created_at) >= weekAgo).length,
      weeklyMoodCheckins: moodCheckins.filter(e => new Date(e.created_at) >= weekAgo).length,
      weeklyActivities: recentCount + selfCareActivities.filter(e => new Date(e.created_at) >= weekAgo).length,
      totalMoodCheckins: moodCheckins.length,
      totalVentEntries: ventEntries.length,
      totalGratitudeEntries: gratitudeEntries.length,
      totalSelfCareActivities: selfCareActivities.filter(a => a.completed).length,
      totalAddictionRecovery: addictionRecoveryPlans.length,
    };
  };

  return {
    ...userData,
    loading,
    insights: getInsights(),
    addMoodCheckin: (item: any) => addItem('moodCheckins', item),
    addVentEntry: (item: any) => addItem('ventEntries', item),
    addGratitudeEntry: (item: any) => addItem('gratitudeEntries', item),
    addSelfCareActivity: (item: any) => addItem('selfCareActivities', item),
    refetch: fetchUserData
  };
};