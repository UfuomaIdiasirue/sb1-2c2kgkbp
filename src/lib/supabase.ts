import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase: any;
let supabaseConfig: any;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your .env file.');
  console.error('Current values:', { 
    supabaseUrl: supabaseUrl || 'Missing', 
    supabaseAnonKey: supabaseAnonKey ? 'Set' : 'Missing' 
  });
  console.error('Please:');
  console.error('1. Create a .env file in your project root');
  console.error('2. Add your Supabase URL: VITE_SUPABASE_URL=https://your-project-id.supabase.co');
  console.error('3. Add your Supabase anon key: VITE_SUPABASE_ANON_KEY=your_anon_key_here');
  console.error('4. Restart your development server');
  
  // Create a mock client to prevent the app from crashing
  const mockClient = {
    from: () => ({
      select: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') }),
      insert: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') }),
      update: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') }),
      delete: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') }),
      upsert: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') }),
    }),
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signUp: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') }),
      signInWithPassword: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') }),
      signOut: () => Promise.resolve({ error: null }),
    }
  };
  
  supabase = mockClient as any;
  supabaseConfig = {
    isConfigured: false,
    supabaseUrl: null,
    supabaseKey: null
  };
} else {
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true, 
      detectSessionInUrl: true
    }
  });
  
  // Export configuration status for debugging
  supabaseConfig = {
    isConfigured: true,
    supabaseUrl: supabaseUrl,
    supabaseKey: supabaseAnonKey
  };
}

export { supabase, supabaseConfig };

// Database types
export interface Profile {
  id: string;
  name: string | null;
  location: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface AssessmentResponse {
  id: string;
  user_id: string;
  primary_use_case: string[];
  desired_features: string[];
  weekly_goal: string;
  created_at: string;
}

export interface MoodCheckin {
  id: string;
  user_id: string;
  mood_emoji: string;
  note: string;
  created_at: string;
}

export interface VentEntry {
  id: string;
  user_id: string;
  message: string;
  is_anonymous: boolean;
  created_at: string;
}

export interface BreakSession {
  id: string;
  user_id: string;
  duration_minutes: number;
  break_type: string;
  created_at: string;
}

export interface GratitudeEntry {
  id: string;
  user_id: string;
  entry: string;
  created_at: string;
}

export interface ReflectionResponse {
  id: string;
  user_id: string;
  prompt_question: string;
  response: string;
  created_at: string;
}

export interface SelfCareActivity {
  id: string;
  user_id: string;
  activity_type: string;
  activity_description: string;
  completed: boolean;
  created_at: string;
}

export interface EnterprisePlan {
  id: string;
  company_name: string;
  contact_person: string;
  email: string;
  employee_count: number;
  plan_duration_months: number;
  goals: string[];
  additional_notes: string;
  status: string;
  created_at: string;
}


// Company Dashboard Types
export interface Company {
  id: string;
  name: string;
  admin_user_id: string;
  plan_type: string;
  employee_limit: number;
  created_at: string;
}

export interface CompanyEmployee {
  id: string;
  company_id: string;
  user_id: string;
  status: string;
  department: string;
  position: string;
  created_at: string;
}

export interface EmployeeWellnessSettings {
  user_id: string;
  share_mood_data: boolean;
  share_activity_data: boolean;
  share_vent_data: boolean;
  share_gratitude_data: boolean;
  updated_at: string;
}

export interface CompanyChallenge {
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