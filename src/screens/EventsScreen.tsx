import React, { useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { SystemMessage } from '../components/SystemMessage';
import { useSystemEvents } from '../hooks/useSystemEvents';
import { SystemEvent, SystemEventType } from '../types';

const EVENT_META: Record<SystemEventType, { icon: string; color: string }> = {
  rank_up:          { icon: '🔺', color: colors.blue400 },
  shadow_extract:   { icon: '💀', color: colors.purple400 },
  boss_victory:     { icon: '⚔',  color: colors.str },
  streak_milestone: { icon: '🔥', color: colors.gold },
  quest_clear:      { icon: '✓',  color: colors.vit },
  level_up:         { icon: '⬆',  color: colors.blue300 },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function EventCard({ event }: { event: SystemEvent }) {
  const meta = EVENT_META[event.event_type] ?? { icon: '●', color: colors.blue400 };
  return (
    <View style={[styles.card, !event.is_read && styles.cardUnread]}>
      {!event.is_read && <View style={[styles.unreadDot, { backgroundColor: meta.color }]} />}
      <View style={[styles.iconWrap, { backgroundColor: meta.color + '22', borderColor: meta.color + '55' }]}>
        <SLText style={styles.icon}>{meta.icon}</SLText>
      </View>
      <View style={styles.cardContent}>
        <SLText style={[styles.cardTitle, { color: meta.color }]}>{event.title}</SLText>
        {event.message ? (
          <SLText style={styles.cardMessage}>{event.message}</SLText>
        ) : null}
        <View style={styles.cardFooter}>
          {event.xp_delta > 0 && (
            <SLText style={styles.xpBadge}>+{event.xp_delta.toLocaleString()} XP</SLText>
          )}
          <SLText style={styles.timeLabel}>{timeAgo(event.created_at)}</SLText>
        </View>
      </View>
    </View>
  );
}

export function EventsScreen() {
  const navigation = useNavigation();
  const { events, unreadCount, loading, markAllRead } = useSystemEvents(50);

  useEffect(() => {
    // Mark all read when screen opens
    if (unreadCount > 0) markAllRead();
  }, []);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <SLText style={styles.backText}>← BACK</SLText>
        </TouchableOpacity>

        <View style={styles.header}>
          <SLText variant="caption" style={styles.headerSub}>HUNTER SYSTEM</SLText>
          <SLText variant="title" style={styles.headerTitle}>EVENTS</SLText>
        </View>

        {unreadCount > 0 && (
          <View style={styles.unreadBanner}>
            <SLText style={styles.unreadText}>{unreadCount} unread notifications</SLText>
          </View>
        )}

        {loading ? (
          <SystemMessage message="Loading event log..." />
        ) : events.length === 0 ? (
          <SystemMessage message="No system events recorded yet. Complete missions to generate events." />
        ) : (
          events.map(e => <EventCard key={e.id} event={e} />)
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 16, paddingTop: 52 },
  backBtn: { marginBottom: 16 },
  backText: { fontSize: 9, color: colors.blue400, letterSpacing: 1.5, fontWeight: '800' },
  header: { marginBottom: 16 },
  headerSub: { color: colors.textDim, marginBottom: 2 },
  headerTitle: { fontSize: 28, fontWeight: '900', letterSpacing: 3, color: colors.text },

  unreadBanner: {
    backgroundColor: 'rgba(59,130,246,0.1)', borderWidth: 1, borderColor: colors.blue700,
    borderRadius: 8, padding: 8, marginBottom: 12, alignItems: 'center',
  },
  unreadText: { fontSize: 10, color: colors.blue400, fontWeight: '700', letterSpacing: 1 },

  card: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, padding: 12, marginBottom: 7, position: 'relative',
  },
  cardUnread: { borderColor: 'rgba(59,130,246,0.3)' },
  unreadDot: {
    position: 'absolute', top: 10, right: 10,
    width: 6, height: 6, borderRadius: 3,
  },
  iconWrap: {
    width: 38, height: 38, borderRadius: 8, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  icon: { fontSize: 18 },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 12, fontWeight: '800', letterSpacing: 0.5, marginBottom: 3 },
  cardMessage: { fontSize: 10, color: colors.textMuted, lineHeight: 15, marginBottom: 6 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  xpBadge: { fontSize: 9, color: colors.blue400, fontWeight: '800' },
  timeLabel: { fontSize: 8, color: colors.textMuted, letterSpacing: 1 },
});
