import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { SystemMessage } from '../components/SystemMessage';
import { useProfile } from '../hooks/useProfile';
import { useStory } from '../hooks/useStory';
import { StoryChapter } from '../types';

const CHAPTER_ICONS = ['📖', '⚔', '🏰', '💀', '🌑', '🐜', '👁', '🔥', '👑'];

function ChapterCard({ chapter, onPress }: { chapter: StoryChapter; onPress: () => void }) {
  const locked = !chapter.is_unlocked;
  return (
    <TouchableOpacity
      style={[styles.chapterCard, locked && styles.chapterCardLocked]}
      onPress={locked ? undefined : onPress}
      activeOpacity={locked ? 1 : 0.8}
    >
      <View style={styles.chapterLeft}>
        <View style={[styles.chapterNumWrap, locked && styles.chapterNumLocked]}>
          <SLText style={[styles.chapterIcon, { opacity: locked ? 0.3 : 1 }]}>
            {locked ? '🔒' : CHAPTER_ICONS[(chapter.chapter_number - 1) % CHAPTER_ICONS.length]}
          </SLText>
        </View>
        <View style={styles.chapterDot} />
      </View>
      <View style={styles.chapterContent}>
        <SLText style={[styles.chapterNum, locked && { color: colors.textMuted }]}>
          CHAPTER {String(chapter.chapter_number).padStart(2, '0')}
        </SLText>
        <SLText style={[styles.chapterTitle, locked && { color: colors.textDim }]}>
          {locked ? '???' : chapter.title}
        </SLText>
        {chapter.is_unlocked && (
          <SLText style={styles.chapterPreview} numberOfLines={2}>
            {chapter.narrative}
          </SLText>
        )}
        {locked && (
          <SLText style={styles.chapterLockHint}>
            {chapter.unlock_rank ? `Reach ${chapter.unlock_rank}-Rank` :
             chapter.unlock_xp   ? `Earn ${chapter.unlock_xp.toLocaleString()} XP` :
             chapter.unlock_streak ? `${chapter.unlock_streak}-day streak` : 'Keep progressing'}
          </SLText>
        )}
      </View>
    </TouchableOpacity>
  );
}

function ChapterModal({ chapter, onClose }: { chapter: StoryChapter; onClose: () => void }) {
  return (
    <View style={styles.modal}>
      <ScrollView contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
        <SLText style={styles.modalChapterNum}>CHAPTER {String(chapter.chapter_number).padStart(2, '0')}</SLText>
        <SLText style={styles.modalTitle}>{chapter.title}</SLText>
        <View style={styles.modalDivider} />
        <SLText style={styles.modalNarrative}>{chapter.narrative}</SLText>
        {chapter.unlocked_at && (
          <SLText style={styles.modalUnlockDate}>
            Unlocked {new Date(chapter.unlocked_at).toLocaleDateString()}
          </SLText>
        )}
        <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
          <SLText style={styles.closeBtnText}>CLOSE</SLText>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

export function StoryScreen() {
  const navigation = useNavigation();
  const { profile } = useProfile();
  const { chapters, unlockedCount, loading } = useStory(
    profile?.total_xp ?? 0,
    profile?.rank ?? 'E',
    profile?.streak_days ?? 0,
  );
  const [selected, setSelected] = useState<StoryChapter | null>(null);

  return (
    <View style={styles.root}>
      {selected && (
        <ChapterModal chapter={selected} onClose={() => setSelected(null)} />
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <SLText style={styles.backText}>← HUNTER</SLText>
        </TouchableOpacity>

        <View style={styles.header}>
          <SLText variant="caption" style={styles.headerSub}>SUNG JIN-WOO</SLText>
          <SLText variant="title" style={styles.headerTitle}>THE STORY</SLText>
        </View>

        <View style={styles.progressStrip}>
          <SLText style={[styles.stripNum, { color: colors.blue400 }]}>{unlockedCount}</SLText>
          <SLText style={styles.stripLabel}>/ {chapters.length} CHAPTERS UNLOCKED</SLText>
        </View>

        <SystemMessage message="Your actions shape the story. Rank up, build your streak, and earn XP to unlock new chapters." />
        <View style={{ height: 16 }} />

        {loading
          ? <SystemMessage message="Loading the story..." />
          : chapters.map(ch => (
              <ChapterCard key={ch.id} chapter={ch} onPress={() => setSelected(ch)} />
            ))
        }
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
  header: { marginBottom: 12 },
  headerSub: { color: colors.textDim, marginBottom: 2 },
  headerTitle: { fontSize: 28, fontWeight: '900', letterSpacing: 3, color: colors.text },

  progressStrip: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 12 },
  stripNum: { fontSize: 32, fontWeight: '900' },
  stripLabel: { fontSize: 11, color: colors.textDim, letterSpacing: 1 },

  chapterCard: {
    flexDirection: 'row', gap: 12,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, padding: 14, marginBottom: 8,
  },
  chapterCardLocked: { opacity: 0.55 },
  chapterLeft: { alignItems: 'center', gap: 4 },
  chapterNumWrap: {
    width: 44, height: 44, borderRadius: 8,
    backgroundColor: 'rgba(59,130,246,0.1)', borderWidth: 1, borderColor: colors.blue700,
    alignItems: 'center', justifyContent: 'center',
  },
  chapterNumLocked: { backgroundColor: 'transparent', borderColor: colors.border },
  chapterIcon: { fontSize: 20 },
  chapterDot: { width: 1, flex: 1, backgroundColor: colors.border },
  chapterContent: { flex: 1 },
  chapterNum: { fontSize: 7, color: colors.blue400, fontWeight: '800', letterSpacing: 2, marginBottom: 3 },
  chapterTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: 4 },
  chapterPreview: { fontSize: 10, color: colors.textMuted, lineHeight: 15 },
  chapterLockHint: { fontSize: 9, color: colors.textMuted, fontStyle: 'italic' },

  modal: {
    position: 'absolute', inset: 0, zIndex: 50,
    backgroundColor: 'rgba(3,1,10,0.97)',
  } as any,
  modalContent: { padding: 24, paddingTop: 64 },
  modalChapterNum: { fontSize: 9, color: colors.blue400, fontWeight: '800', letterSpacing: 3, marginBottom: 6 },
  modalTitle: { fontSize: 22, fontWeight: '900', color: colors.text, letterSpacing: 2, marginBottom: 16 },
  modalDivider: { height: 1, backgroundColor: colors.border, marginBottom: 20 },
  modalNarrative: { fontSize: 14, color: colors.text, lineHeight: 24, marginBottom: 24 },
  modalUnlockDate: { fontSize: 9, color: colors.textMuted, letterSpacing: 1, marginBottom: 20 },
  closeBtn: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 8, paddingVertical: 12, alignItems: 'center',
  },
  closeBtnText: { fontSize: 11, fontWeight: '900', color: colors.text, letterSpacing: 2 },
});
