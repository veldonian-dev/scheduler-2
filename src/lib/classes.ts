import { supabase } from './supabase';

export type AppClass = {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  capacity: number;
  registered_count: number;
  is_registered: boolean;
};

export async function getCalendar(start: string, end: string): Promise<AppClass[]> {
  const { data, error } = await supabase.rpc('get_calendar', { p_start: start, p_end: end });
  if (error) throw error;
  return data ?? [];
}

export async function registerForClass(classId: string) {
  const { data, error } = await supabase.rpc('register_for_class', { p_class_id: classId });
  if (error) throw error;
  return data;
}

export async function cancelRegistration(classId: string) {
  const { error } = await supabase.rpc('cancel_registration', { p_class_id: classId });
  if (error) throw error;
}
