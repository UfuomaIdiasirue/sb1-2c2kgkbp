import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

interface Company {
  id: string;
  name: string;
  admin_user_id: string;
  plan_type: string;
  employee_limit: number;
  created_at: string;
}

interface CompanyEmployee {
  id: string;
  company_id: string;
  user_id: string;
  status: string;
  department: string;
  position: string;
  created_at: string;
  profile?: {
    name: string;
    avatar_url?: string;
  };
}

interface WellnessSettings {
  user_id: string;
  share_mood_data: boolean;
  share_activity_data: boolean;
  share_vent_data: boolean;
  share_gratitude_data: boolean;
  updated_at: string;
}

interface ManualEmployee {
  id: string;
  company_id: string;
  name: string;
  email: string | null;
  department: string;
  position: string;
  phone: string;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export const useCompany = () => {
  const [company, setCompany] = useState<Company | null>(null);
  const [employees, setEmployees] = useState<CompanyEmployee[]>([]);
  const [manualEmployees, setManualEmployees] = useState<ManualEmployee[]>([]);
  const [wellnessSettings, setWellnessSettings] = useState<WellnessSettings | null>(null);
  const [isCompanyAdmin, setIsCompanyAdmin] = useState(false);
  const [isCompanyEmployee, setIsCompanyEmployee] = useState(false);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      checkCompanyStatus();
      fetchWellnessSettings();
    } else {
      resetState();
    }
  }, [user]);

  const resetState = () => {
    setCompany(null);
    setEmployees([]);
    setManualEmployees([]);
    setWellnessSettings(null);
    setIsCompanyAdmin(false);
    setIsCompanyEmployee(false);
    setLoading(false);
  };

  const checkCompanyStatus = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Check if user is a company admin
      const { data: adminCompany, error: adminError } = await supabase
        .from('companies')
        .select('*')
        .eq('admin_user_id', user.id)
        .maybeSingle();

      if (adminCompany && !adminError) {
        setCompany(adminCompany);
        setIsCompanyAdmin(true);
        await fetchEmployees(adminCompany.id);
        await fetchManualEmployees(adminCompany.id);
      } else {
        // Check if user is an employee
        const { data: employeeRecord, error: employeeError } = await supabase
          .from('company_employees')
          .select('company_id')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .maybeSingle();

        if (employeeRecord && !employeeError) {
          // Fetch company data separately
          const { data: companyData, error: companyError } = await supabase
            .from('companies')
            .select('*')
            .eq('id', employeeRecord.company_id)
            .maybeSingle();

          if (companyData && !companyError) {
            setCompany(companyData);
          }
          setIsCompanyEmployee(true);
        }
      }
    } catch (error) {
      console.error('Error checking company status:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async (companyId: string) => {
    try {
      const { data, error } = await supabase
        .from('company_employees')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching employees:', error);
        setEmployees([]);
        return;
      }
      
      // Fetch profiles separately to avoid join issues
      if (data && data.length > 0) {
        const userIds = data.map(emp => emp.user_id);
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, name, avatar_url')
          .in('id', userIds);

        const employeesWithProfiles = data.map(emp => ({
          ...emp,
          profile: profiles?.find(p => p.id === emp.user_id) || { name: 'Employee', avatar_url: null }
        }));
        
        setEmployees(employeesWithProfiles);
      } else {
        setEmployees([]);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      setEmployees([]);
    }
  };

  const fetchWellnessSettings = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('employee_wellness_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data && !error) {
        setWellnessSettings(data);
      }
    } catch (error) {
      console.error('Error fetching wellness settings:', error);
    }
  };

  const fetchManualEmployees = async (companyId: string) => {
    try {
      const { data, error } = await supabase
        .from('manual_employees')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching manual employees:', error);
        setManualEmployees([]);
        return;
      }

      setManualEmployees(data || []);
    } catch (error) {
      console.error('Error fetching manual employees:', error);
      setManualEmployees([]);
    }
  };

  const createCompany = async (name: string, planType: string = 'small_team') => {
    if (!user) return { error: new Error('No user') };

    try {
      const { data, error } = await supabase
        .from('companies')
        .insert({
          name,
          admin_user_id: user.id,
          plan_type: planType
        })
        .select()
        .single();

      if (error) throw error;

      setCompany(data);
      setIsCompanyAdmin(true);
      return { data, error: null };
    } catch (error) {
      console.error('Error creating company:', error);
      return { data: null, error };
    }
  };

  const inviteEmployee = async (email: string, department: string = '', position: string = '') => {
    if (!company || !user) return { error: new Error('Not authorized') };

    try {
      // Check if user exists in profiles table
      const { data: existingUser, error: userError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle();

      if (userError && userError.code !== 'PGRST116') {
        throw userError;
      }

      if (existingUser) {
        // User exists, add them as employee
        const { data, error } = await supabase
          .from('company_employees')
          .insert({
            company_id: company.id,
            user_id: existingUser.id,
            department,
            position,
            status: 'active'
          })
          .select()
          .single();

        if (error) throw error;
        
        if (company.id) {
          await fetchEmployees(company.id);
        }
        return { data, error: null };
      } else {
        // User doesn't exist, create invitation record
        const { data, error } = await supabase
          .from('employee_invitations')
          .insert({
            company_id: company.id,
            email: email.trim(),
            department,
            position,
            invited_by: user.id,
            status: 'pending'
          })
          .select()
          .single();

        if (error) throw error;
        return { data, error: null };
      }
    } catch (error) {
      console.error('Error inviting employee:', error);
      return { data: null, error };
    }
  };

  const updateWellnessSettings = async (settings: Partial<WellnessSettings>) => {
    if (!user) return { error: new Error('No user') };

    try {
      const { data, error } = await supabase
        .from('employee_wellness_settings')
        .upsert({
          user_id: user.id,
          ...settings,
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      setWellnessSettings(data);
      return { data, error: null };
    } catch (error) {
      console.error('Error updating wellness settings:', error);
      return { data: null, error };
    }
  };

  const removeEmployee = async (employeeId: string) => {
    if (!company) return { error: new Error('Not authorized') };

    try {
      const { error } = await supabase
        .from('company_employees')
        .delete()
        .eq('id', employeeId);

      if (error) throw error;

      if (company.id) {
        await fetchEmployees(company.id);
      }
      return { error: null };
    } catch (error) {
      console.error('Error removing employee:', error);
      return { error };
    }
  };

  const addManualEmployee = async (employeeData: Omit<ManualEmployee, 'id' | 'created_at' | 'updated_at'>) => {
    if (!company) return { data: null, error: new Error('Not authorized') };

    try {
      const { data, error } = await supabase
        .from('manual_employees')
        .insert(employeeData)
        .select()
        .single();

      if (error) throw error;

      if (company.id) {
        await fetchManualEmployees(company.id);
      }
      return { data, error: null };
    } catch (error) {
      console.error('Error adding manual employee:', error);
      return { data: null, error };
    }
  };

  const updateManualEmployee = async (employeeId: string, updates: Partial<Omit<ManualEmployee, 'id' | 'created_at' | 'updated_at'>>) => {
    if (!company) return { data: null, error: new Error('Not authorized') };

    try {
      const { data, error } = await supabase
        .from('manual_employees')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', employeeId)
        .select()
        .single();

      if (error) throw error;

      if (company.id) {
        await fetchManualEmployees(company.id);
      }
      return { data, error: null };
    } catch (error) {
      console.error('Error updating manual employee:', error);
      return { data: null, error };
    }
  };

  const deleteManualEmployee = async (employeeId: string) => {
    if (!company) return { error: new Error('Not authorized') };

    try {
      const { error } = await supabase
        .from('manual_employees')
        .delete()
        .eq('id', employeeId);

      if (error) throw error;

      if (company.id) {
        await fetchManualEmployees(company.id);
      }
      return { error: null };
    } catch (error) {
      console.error('Error deleting manual employee:', error);
      return { error };
    }
  };

  return {
    company,
    employees,
    manualEmployees,
    wellnessSettings,
    isCompanyAdmin,
    isCompanyEmployee,
    loading,
    createCompany,
    inviteEmployee,
    updateWellnessSettings,
    removeEmployee,
    addManualEmployee,
    updateManualEmployee,
    deleteManualEmployee,
    refetch: checkCompanyStatus
  };
};