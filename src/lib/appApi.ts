import type { Profile, Tier } from '../types/database';
import { supabase } from './supabase';

export type AppStats = { total: number; tierCounts: Record<Tier, number> };

function toError(data: unknown, fallback: string): string {
  if (data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string') {
    return (data as { error: string }).error;
  }
  return fallback;
}

export async function getAppStats(accessToken: string): Promise<{ data?: AppStats; error?: string }> {
  if (!accessToken || accessToken === 'undefined') {
    return { error: 'Not signed in' };
  }
  const { data, error } = await supabase.functions.invoke('get-app-stats', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (error) return { error: toError(data, error.message) };
  if (data?.error) return { error: String(data.error) };
  return { data: data as AppStats };
}

export async function getAppProfiles(
  accessToken: string,
  opts?: { tier?: Tier | ''; search?: string }
): Promise<{ data?: Profile[]; error?: string }> {
  if (!accessToken || accessToken === 'undefined') {
    return { error: 'Not signed in' };
  }
  const { data, error } = await supabase.functions.invoke('get-app-profiles', {
    body: opts ? { tier: opts.tier || undefined, search: opts.search || undefined } : {},
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (error) return { error: toError(data, error.message) };
  if (data?.error) return { error: String(data.error) };
  return { data: (data?.profiles ?? []) as Profile[] };
}

export async function updateAppProfileTier(
  accessToken: string,
  id: string,
  tier: Tier
): Promise<{ error?: string }> {
  if (!accessToken || accessToken === 'undefined') {
    return { error: 'Not signed in' };
  }
  const { data, error } = await supabase.functions.invoke('update-app-profile-tier', {
    body: { id, tier },
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (error) return { error: toError(data, error.message) };
  if (data?.error) return { error: String(data.error) };
  return {};
}
