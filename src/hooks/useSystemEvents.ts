import { useState, useEffect, useCallback } from 'react';
import { supabase, PROFILE_ID } from '../lib/supabase';
import { SystemEvent, SystemEventType } from '../types';

export function useSystemEvents(limit = 20) {
  const [events, setEvents] = useState<SystemEvent[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    const { data } = await supabase
      .from('system_events')
      .select('*')
      .eq('profile_id', PROFILE_ID)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (data) {
      setEvents(data);
      setUnreadCount(data.filter(e => !e.is_read).length);
    }
    setLoading(false);
  }, [limit]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const pushEvent = useCallback(async (
    event_type: SystemEventType,
    title: string,
    message?: string,
    xp_delta = 0,
  ) => {
    const { data } = await supabase
      .from('system_events')
      .insert({ profile_id: PROFILE_ID, event_type, title, message, xp_delta })
      .select()
      .single();
    if (data) setEvents(prev => [data, ...prev]);
    return data;
  }, []);

  const markAllRead = useCallback(async () => {
    await supabase
      .from('system_events')
      .update({ is_read: true })
      .eq('profile_id', PROFILE_ID)
      .eq('is_read', false);
    setEvents(prev => prev.map(e => ({ ...e, is_read: true })));
    setUnreadCount(0);
  }, []);

  return { events, unreadCount, loading, refetch: fetchEvents, pushEvent, markAllRead };
}
