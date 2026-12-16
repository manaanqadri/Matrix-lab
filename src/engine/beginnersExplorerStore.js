const EXPLORER_STORAGE_KEY = 'matrixlab_beginners_explorer_v1';

export function createInitialExplorerState() {
  return {
    started: false,
    activeLessonId: 'be-intro',
    completedLessonIds: [],
    lessonScores: {}, // { [lessonId]: { correct: number, total: number } }
    answeredQuestions: {}, // { [questionId]: { selected: string|number, isCorrect: boolean } }
    language: 'english',
  };
}

export function loadExplorerState() {
  try {
    if (typeof localStorage === 'undefined') return createInitialExplorerState();
    const raw = localStorage.getItem(EXPLORER_STORAGE_KEY);
    if (!raw) return createInitialExplorerState();
    const parsed = JSON.parse(raw);
    return { ...createInitialExplorerState(), ...parsed };
  } catch {
    return createInitialExplorerState();
  }
}

export function saveExplorerState(state) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(EXPLORER_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage errors
  }
}

export function isExplorerLessonUnlocked(lessons, lessonIndex, completedLessonIds = []) {
  if (lessonIndex === 0) return true;
  const prev = lessons[lessonIndex - 1];
  return Boolean(prev && completedLessonIds.includes(prev.id));
}

export function recordExplorerAnswer(prev, lessons, lessonId, questionId, selected, isCorrect) {
  const nextAnswered = {
    ...(prev.answeredQuestions || {}),
    [questionId]: { selected, isCorrect },
  };

  const lesson = lessons.find((l) => l.id === lessonId);
  if (!lesson) return { ...prev, answeredQuestions: nextAnswered };

  const totalQ = lesson.practiceQuestions.length;
  const correctCount = lesson.practiceQuestions.filter(
    (q) => nextAnswered[q.id]?.isCorrect
  ).length;

  const nextScores = {
    ...(prev.lessonScores || {}),
    [lessonId]: { correct: correctCount, total: totalQ },
  };

  // Unlock prerequisite met when student scores at least 2 out of 3 (or all if < 2)
  const requiredCorrect = Math.min(2, totalQ);
  const completedSet = new Set(prev.completedLessonIds || []);
  if (correctCount >= requiredCorrect) {
    completedSet.add(lessonId);
  }

  return {
    ...prev,
    started: true,
    answeredQuestions: nextAnswered,
    lessonScores: nextScores,
    completedLessonIds: Array.from(completedSet),
  };
}
