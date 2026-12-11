import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';

import { ExerciseGrid } from '../components/ExerciseGrid';
import { Button, Header, Screen } from '../components/ui';
import { formatLong } from '../format';
import { useGym } from '../store';
import { colors, text } from '../theme';
import type { WorkoutBlock } from '../types';

type Draft = { sets: string; reps: string; load: string };

export function SessionDetail({
  id,
  onBack,
  onOpenExercise,
}: {
  id: string;
  onBack: () => void;
  onOpenExercise: (exerciseId: string) => void;
}) {
  const { sessions, updateSession, deleteSession } = useGym();
  const session = sessions.find((item) => item.id === id);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!session) return;
    const next: Record<string, Draft> = {};
    for (const block of session.blocks) {
      next[block.exerciseId] = {
        sets: String(block.sets),
        reps: String(block.reps),
        load: String(block.load),
      };
    }
    setDrafts(next);
    setError('');
    setSaved(false);
  }, [session]);

  const exerciseIds = useMemo(() => session?.blocks.map((block) => block.exerciseId) ?? [], [session]);

  if (!session) {
    return (
      <Screen>
        <Pressable onPress={onBack}>
          <Text style={text.mute}>Back</Text>
        </Pressable>
        <Text style={text.body}>Session not found.</Text>
      </Screen>
    );
  }

  function changeDraft(exerciseId: string, patch: Partial<Draft>) {
    setSaved(false);
    setDrafts((current) => ({
      ...current,
      [exerciseId]: { ...current[exerciseId], ...patch },
    }));
  }

  function save() {
    if (!session) return;

    const blocks: WorkoutBlock[] = exerciseIds.map((exerciseId) => {
      const draft = drafts[exerciseId];
      return {
        exerciseId,
        sets: Number(draft?.sets),
        reps: Number(draft?.reps),
        load: Number(draft?.load),
      };
    });

    const invalid = blocks.some((block, index) => {
      const draft = drafts[exerciseIds[index]];
      return (
        !draft ||
        draft.sets.trim() === '' ||
        draft.reps.trim() === '' ||
        draft.load.trim() === '' ||
        !Number.isInteger(block.sets) ||
        block.sets < 1 ||
        !Number.isInteger(block.reps) ||
        block.reps < 1 ||
        !Number.isFinite(block.load) ||
        block.load < 0
      );
    });

    if (invalid) {
      setError('Sets and reps need a whole number. Load can be 0.');
      return;
    }

    updateSession(session.id, { blocks });
    setError('');
    setSaved(true);
  }

  function confirmDelete() {
    const current = session;
    if (!current) return;
    Alert.alert('Remove session?', `Delete “${current.title}” from ${formatLong(current.date)}.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          deleteSession(current.id);
          onBack();
        },
      },
    ]);
  }

  return (
    <Screen>
      <Pressable onPress={onBack} hitSlop={8}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>
      <Header title={session.title} detail={`${formatLong(session.date)} · edit sets, reps and kg`} />

      <ExerciseGrid
        exerciseIds={exerciseIds}
        onPressExercise={onOpenExercise}
        editable
        drafts={drafts}
        onChangeDraft={changeDraft}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {saved ? <Text style={styles.ok}>Session updated.</Text> : null}
      <Button label="Save changes" onPress={save} />
      <Button label="Remove from day" tone="ghost" onPress={confirmDelete} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
  ok: {
    color: colors.success,
    fontSize: 13,
  },
});
