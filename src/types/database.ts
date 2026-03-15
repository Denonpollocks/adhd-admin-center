export type Tier = 'beginner' | 'premium' | 'pro';

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  tier: Tier;
  onboarding_completed: boolean;
  age: number | null;
  sex: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  activity_level: string | null;
  goal: string | null;
  dietary_preference: string | null;
  allergies: string | null;
  date_of_birth: string | null;
  phone_number: string | null;
  goal_target_date: string | null;
  calorie_target_kcal: number | null;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  user_id: string;
}

export interface HelpArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export type SupportTicketStatus = 'open' | 'in_progress' | 'closed';

export interface SupportTicket {
  id: string;
  user_id: string | null;
  email: string;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  created_at: string;
}
