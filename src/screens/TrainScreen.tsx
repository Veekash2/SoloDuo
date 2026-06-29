import React, { useState } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity,
  Modal, TextInput, KeyboardAvoidingView, Platform, Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { SystemMessage } from '../components/SystemMessage';
import { EXERCISES } from '../lib/data';
import { WorkoutMode, Exercise, AttributeKey } from '../types';
import { RootStackParamList } from '../navigation';
import { useCustomExercises } from '../hooks/useCustomExercises';

const MODES: { key: WorkoutMode; label: string; icon: string; desc: string }[] = [
  { key: 'home', label: 'HOME', icon: '🏠', desc: 'Bodyweight training. No equipment needed.' },
  { key: 'gym', label: 'GYM', icon: '🏋️', desc: 'Full gym access. Max XP potential.' },
  { key: 'dumbbells', label: 'DUMBBELLS', icon: '💪', desc: 'Dumbbell set. Bonus XP for heavy loads.' },
];

const ATTRS: { key: AttributeKey; icon: string; color: string }[] = [
  { key: 'str', icon: '⚔', color: colors.str },
  { key: 'agi', icon: '⚡', color: colors.agi },
  { key: 'vit', icon: '💧', color: colors.vit },
  { key: 'end', icon: '🛡', color: colors.end },
  { key: 'int', icon: '📖', color: colors.int },
  { key: 'sen', icon: '👁', color: colors.sen },
];

const ATTR_COLOR: Record<string, string> = {
  str: colors.str, agi: colors.agi, int: colors.int,
  vit: colors.vit, end: colors.end, sen: colors.sen,
};

function ExerciseCard({ exercise, isCustom, onDelete }: {
  exercise: Exercise;
  isCustom?: boolean;
  onDelete?: () => void;
}) {
  const attrColor = ATTR_COLOR[exercise.attribute] || colors.blue400;
  return (
    <View style={[styles.exerciseCard, { borderLeftColor: attrColor }]}>
      <View style={styles.exerciseLeft}>
        <View style={styles.exerciseNameRow}>
          <SLText style={styles.exerciseName}>{exercise.name}</SLText>
          {isCustom && (
            <View style={styles.customBadge}>
              <SLText style={styles.customBadgeText}>CUSTOM</SLText>
            </View>
          )}
        </View>
        <SLText style={styles.exerciseSets}>
          {exercise.default_sets}×{exercise.default_reps} {exercise.default_reps === 0 ? 'min' : 'reps'}
        </SLText>
      </View>
      <View style={styles.exerciseRight}>
        <View style={[styles.attrBadge, { backgroundColor: attrColor + '22', borderColor: attrColor }]}>
          <SLText style={[styles.attrLabel, { color: attrColor }]}>{exercise.attribute.toUpperCase()}</SLText>
        </View>
        <SLText style={styles.xpBadge}>+{exercise.base_xp} XP</SLText>
        {isCustom && onDelete && (
          <TouchableOpacity onPress={onDelete} style={styles.deleteBtn} hitSlop={8}>
            <SLText style={styles.deleteBtnText}>✕</SLText>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export function TrainScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [mode, setMode] = useState<WorkoutMode>('home');
  const { exercises: customExercises, addExercise, deleteExercise } = useCustomExercises();

  const [showModal, setShowModal] = useState(false);
  const [formName, setFormName] = useState('');
  const [formAttr, setFormAttr] = useState<AttributeKey>('str');
  const [formSets, setFormSets] = useState('3');
  const [formReps, setFormReps] = useState('10');
  const [formXP, setFormXP] = useState('15');

  const filtered = EXERCISES.filter(e => e.modes.includes(mode));
  const filteredCustom = customExercises.filter(e => e.modes.includes(mode));

  const openModal = () => {
    setFormName('');
    setFormAttr('str');
    setFormSets('3');
    setFormReps('10');
    setFormXP('15');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) return;
    await addExercise({
      name: formName.trim(),
      attribute: formAttr,
      modes: [mode],
      default_sets: parseInt(formSets) || 3,
      default_reps: parseInt(formReps) || 10,
      base_xp: parseInt(formXP) || 15,
    });
    setShowModal(false);
  };

  return (
    <>
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <SLText variant="caption" style={styles.headerSub}>PHYSICAL ENHANCEMENT</SLText>
          <SLText variant="title" style={styles.headerTitle}>TRAINING GROUNDS</SLText>
        </View>

        {/* Mode selector */}
        <View style={styles.modeRow}>
          {MODES.map(m => {
            const active = mode === m.key;
            return (
              <TouchableOpacity
                key={m.key}
                style={[styles.modeTab, active && styles.modeTabActive]}
                onPress={() => setMode(m.key)}
                activeOpacity={0.7}
              >
                <SLText style={styles.modeIcon}>{m.icon}</SLText>
                <SLText style={[styles.modeLabel, active && styles.modeLabelActive]}>{m.label}</SLText>
              </TouchableOpacity>
            );
          })}
        </View>

        <SystemMessage message={MODES.find(m => m.key === mode)?.desc ?? ''} />

        <TouchableOpacity
          style={styles.startBtn}
          onPress={() => navigation.navigate('WorkoutActive', { mode })}
          activeOpacity={0.85}
        >
          <SLText style={styles.startBtnText}>⚔  START SESSION</SLText>
        </TouchableOpacity>

        <View style={{ height: 8 }} />

        {filtered.map(ex => (
          <ExerciseCard key={ex.id} exercise={ex} />
        ))}

        {/* Custom exercises */}
        <View style={styles.customHeader}>
          <SLText style={styles.customSectionLabel}>CUSTOM EXERCISES</SLText>
          <TouchableOpacity style={styles.addBtn} onPress={openModal} activeOpacity={0.8}>
            <SLText style={styles.addBtnText}>+ ADD</SLText>
          </TouchableOpacity>
        </View>

        {filteredCustom.length === 0 ? (
          <View style={styles.emptyCustom}>
            <SLText style={styles.emptyCustomText}>
              No custom exercises for {mode.toUpperCase()} yet.{'\n'}Tap + ADD to create one.
            </SLText>
          </View>
        ) : (
          filteredCustom.map(ex => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              isCustom
              onDelete={() => deleteExercise(ex.id)}
            />
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Add exercise modal */}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowModal(false)}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalKbAvoid}
          >
            <Pressable style={styles.modalSheet} onPress={e => e.stopPropagation()}>
              <View style={styles.modalHandle} />
              <SLText style={styles.modalTitle}>NEW EXERCISE</SLText>
              <View style={styles.modalModeBadge}>
                <SLText style={styles.modalModeText}>{mode.toUpperCase()} MODE</SLText>
              </View>

              <SLText style={styles.fieldLabel}>EXERCISE NAME</SLText>
              <TextInput
                style={styles.textInput}
                value={formName}
                onChangeText={setFormName}
                placeholder="e.g. Cable Fly"
                placeholderTextColor={colors.textDim}
                autoCapitalize="words"
                returnKeyType="done"
              />

              <SLText style={styles.fieldLabel}>ATTRIBUTE</SLText>
              <View style={styles.attrRow}>
                {ATTRS.map(a => (
                  <TouchableOpacity
                    key={a.key}
                    style={[
                      styles.attrPill,
                      formAttr === a.key && { backgroundColor: a.color + '33', borderColor: a.color },
                    ]}
                    onPress={() => setFormAttr(a.key)}
                    activeOpacity={0.8}
                  >
                    <SLText style={[
                      styles.attrPillText,
                      formAttr === a.key && { color: a.color },
                    ]}>
                      {a.icon} {a.key.toUpperCase()}
                    </SLText>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.numberRow}>
                <View style={styles.numberField}>
                  <SLText style={styles.fieldLabel}>SETS</SLText>
                  <TextInput
                    style={styles.textInput}
                    value={formSets}
                    onChangeText={setFormSets}
                    keyboardType="number-pad"
                    placeholder="3"
                    placeholderTextColor={colors.textDim}
                  />
                </View>
                <View style={styles.numberField}>
                  <SLText style={styles.fieldLabel}>REPS</SLText>
                  <TextInput
                    style={styles.textInput}
                    value={formReps}
                    onChangeText={setFormReps}
                    keyboardType="number-pad"
                    placeholder="10"
                    placeholderTextColor={colors.textDim}
                  />
                </View>
                <View style={styles.numberField}>
                  <SLText style={styles.fieldLabel}>BASE XP</SLText>
                  <TextInput
                    style={styles.textInput}
                    value={formXP}
                    onChangeText={setFormXP}
                    keyboardType="number-pad"
                    placeholder="15"
                    placeholderTextColor={colors.textDim}
                  />
                </View>
              </View>

              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)} activeOpacity={0.8}>
                  <SLText style={styles.cancelBtnText}>CANCEL</SLText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveBtn, !formName.trim() && styles.saveBtnDisabled]}
                  onPress={handleSave}
                  disabled={!formName.trim()}
                  activeOpacity={0.85}
                >
                  <SLText style={styles.saveBtnText}>SAVE EXERCISE</SLText>
                </TouchableOpacity>
              </View>
            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 16, paddingTop: 48 },
  header: { marginBottom: 16 },
  headerSub: { color: colors.textDim, marginBottom: 2 },
  headerTitle: { fontSize: 28, fontWeight: '900', letterSpacing: 3, color: colors.text },

  modeRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  modeTab: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
    gap: 4,
  },
  modeTabActive: {
    borderColor: colors.blue500,
    backgroundColor: 'rgba(59,130,246,0.1)',
  },
  modeIcon: { fontSize: 20 },
  modeLabel: { fontSize: 8, fontWeight: '800', letterSpacing: 1.5, color: colors.textDim },
  modeLabelActive: { color: colors.blue400 },

  startBtn: {
    backgroundColor: colors.blue700,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 4,
    shadowColor: colors.blue400,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  startBtnText: { fontSize: 13, fontWeight: '900', color: colors.text, letterSpacing: 2 },

  exerciseCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderRadius: 8,
    padding: 12,
    marginBottom: 6,
  },
  exerciseLeft: { flex: 1 },
  exerciseNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  exerciseName: { fontSize: 13, fontWeight: '700' },
  exerciseSets: { fontSize: 10, color: colors.textDim },
  exerciseRight: { alignItems: 'flex-end', gap: 4 },
  attrBadge: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  attrLabel: { fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  xpBadge: { fontSize: 9, color: colors.blue400, fontWeight: '700' },

  customBadge: {
    backgroundColor: 'rgba(168,85,247,0.15)',
    borderWidth: 1,
    borderColor: colors.purple400,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  customBadgeText: { fontSize: 7, fontWeight: '900', color: colors.purple400, letterSpacing: 1 },

  deleteBtn: { padding: 2 },
  deleteBtnText: { fontSize: 10, color: colors.textDim, fontWeight: '700' },

  customHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 8,
  },
  customSectionLabel: { fontSize: 9, fontWeight: '800', color: colors.textDim, letterSpacing: 2 },
  addBtn: {
    backgroundColor: 'rgba(59,130,246,0.12)',
    borderWidth: 1,
    borderColor: colors.blue500,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  addBtnText: { fontSize: 9, fontWeight: '900', color: colors.blue400, letterSpacing: 1.5 },

  emptyCustom: {
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  emptyCustomText: { fontSize: 10, color: colors.textDim, textAlign: 'center', lineHeight: 18 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalKbAvoid: { width: '100%' },
  modalSheet: {
    backgroundColor: '#0d0a2e',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderColor: 'rgba(59,130,246,0.3)',
    padding: 20,
    paddingBottom: 36,
    gap: 12,
  },
  modalHandle: {
    width: 36,
    height: 3,
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  modalTitle: { fontSize: 18, fontWeight: '900', letterSpacing: 3, color: colors.text },
  modalModeBadge: {
    backgroundColor: 'rgba(59,130,246,0.12)',
    borderWidth: 1,
    borderColor: colors.blue700,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  modalModeText: { fontSize: 8, fontWeight: '900', color: colors.blue400, letterSpacing: 1.5 },

  fieldLabel: { fontSize: 8, fontWeight: '800', color: colors.textDim, letterSpacing: 1.5, marginBottom: -6 },
  textInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },

  attrRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  attrPill: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  attrPillText: { fontSize: 9, fontWeight: '800', color: colors.textDim, letterSpacing: 1 },

  numberRow: { flexDirection: 'row', gap: 8 },
  numberField: { flex: 1, gap: 4 },

  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: 10, fontWeight: '800', color: colors.textDim, letterSpacing: 1.5 },
  saveBtn: {
    flex: 2,
    backgroundColor: colors.blue700,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    shadowColor: colors.blue400,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  saveBtnDisabled: { backgroundColor: colors.surface, shadowOpacity: 0 },
  saveBtnText: { fontSize: 10, fontWeight: '900', color: colors.text, letterSpacing: 1.5 },
});
