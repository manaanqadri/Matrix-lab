const PROGRESS_STORAGE_KEY = 'matrixlab_intelligence_v1';

export const TOPIC_LABELS = {
  add: 'Matrix Addition',
  subtract: 'Matrix Subtraction',
  multiply: 'Matrix Multiplication',
  transpose: 'Matrix Transpose',
  inverse: 'Inverse Matrix',
  'linear-solver': 'Linear Equations',
};

export const BADGE_DEFS = [
  { id: 'first-step', name: 'First Step', desc: 'Complete your first MatrixLab exercise', icon: '🌱' },
  { id: 'accuracy-pro', name: 'Sharp Mind', desc: 'Reach 5 correct answers in a row', icon: '🎯' },
  { id: 'xp-250', name: 'Rising Scholar', desc: 'Earn 250+ XP across practice and missions', icon: '⚡' },
  { id: 'xp-500', name: 'Matrix Master', desc: 'Earn 500+ XP across MatrixLab', icon: '🏆' },
  { id: 'mission-3', name: 'Explorer', desc: 'Complete at least 3 Matrix Missions', icon: '🚀' },
];

export function createInitialProgress() {
  return {
    xp: 0,
    streak: 0,
    bestStreak: 0,
    totalCompleted: 0,
    totalCorrect: 0,
    totalIncorrect: 0,
    topicStats: {
      add: { correct: 0, incorrect: 0 },
      subtract: { correct: 0, incorrect: 0 },
      multiply: { correct: 0, incorrect: 0 },
      transpose: { correct: 0, incorrect: 0 },
      inverse: { correct: 0, incorrect: 0 },
      'linear-solver': { correct: 0, incorrect: 0 },
    },
    recentAttempts: [],
    mistakeHistory: [],
    detectorChecks: [],
    completedMissions: [],
    badges: [],
  };
}

export function loadProgress() {
  try {
    if (typeof localStorage === 'undefined') return createInitialProgress();
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw);
    const base = createInitialProgress();
    return {
      ...base,
      ...parsed,
      topicStats: { ...base.topicStats, ...(parsed.topicStats || {}) },
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(state) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function evaluateBadges(next) {
  const earned = new Set(next.badges || []);
  if (next.totalCompleted >= 1) earned.add('first-step');
  if (next.bestStreak >= 5) earned.add('accuracy-pro');
  if (next.xp >= 250) earned.add('xp-250');
  if (next.xp >= 500) earned.add('xp-500');
  if ((next.completedMissions || []).length >= 3) earned.add('mission-3');
  return Array.from(earned);
}

export function applyExerciseAttempt(prev, { topic, correct, source = 'practice', points = 20, label = '' }) {
  const safeTopic = prev.topicStats[topic] ? topic : 'add';
  const prevTopic = prev.topicStats[safeTopic];
  const nextStreak = correct ? prev.streak + 1 : 0;
  const nextBestStreak = Math.max(prev.bestStreak, nextStreak);
  const xpGain = correct ? points : 5;

  const attempt = {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    topic: safeTopic,
    correct,
    source,
    label: label || TOPIC_LABELS[safeTopic],
    xpGain,
    timestamp: new Date().toISOString(),
  };

  const next = {
    ...prev,
    xp: prev.xp + xpGain,
    streak: nextStreak,
    bestStreak: nextBestStreak,
    totalCompleted: prev.totalCompleted + 1,
    totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
    totalIncorrect: prev.totalIncorrect + (correct ? 0 : 1),
    topicStats: {
      ...prev.topicStats,
      [safeTopic]: {
        correct: prevTopic.correct + (correct ? 1 : 0),
        incorrect: prevTopic.incorrect + (correct ? 0 : 1),
      },
    },
    recentAttempts: [attempt, ...(prev.recentAttempts || [])].slice(0, 40),
  };
  next.badges = evaluateBadges(next);
  return next;
}

export function applyMissionComplete(prev, missionId, points = 50) {
  const already = (prev.completedMissions || []).includes(missionId);
  const next = {
    ...prev,
    xp: prev.xp + (already ? 10 : points),
    completedMissions: already ? prev.completedMissions : [...prev.completedMissions, missionId],
  };
  next.badges = evaluateBadges(next);
  return next;
}

export function analyzePerformance(progress) {
  const topics = Object.keys(TOPIC_LABELS).map((id) => {
    const stat = progress.topicStats?.[id] || { correct: 0, incorrect: 0 };
    const total = stat.correct + stat.incorrect;
    const accuracy = total > 0 ? Math.round((stat.correct / total) * 100) : null;
    return {
      id,
      label: TOPIC_LABELS[id],
      correct: stat.correct,
      incorrect: stat.incorrect,
      total,
      accuracy,
    };
  });

  const weakTopics = topics
    .filter((t) => t.total > 0 && t.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy);

  const unpracticed = topics.filter((t) => t.total === 0);

  const overallAccuracy =
    progress.totalCompleted > 0
      ? Math.round((progress.totalCorrect / progress.totalCompleted) * 100)
      : 0;

  return {
    topics,
    weakTopics,
    unpracticed,
    overallAccuracy,
  };
}

export function applyDetectorCheck(prev, { topic, isCorrect, errorCategory = 'calculation-error', mistakeType = 'Calculation Error', summary = '' }) {
  const withAttempt = applyExerciseAttempt(prev, {
    topic,
    correct: isCorrect,
    source: 'mistake-detector',
    points: isCorrect ? 25 : 5,
    label: `Mistake Detector (${TOPIC_LABELS[topic] || topic})`,
  });

  const nextChecks = [
    ...(prev.detectorChecks || []),
    { topic, correct: isCorrect, timestamp: new Date().toISOString() },
  ].slice(-50);

  let nextHistory = prev.mistakeHistory || [];
  if (!isCorrect) {
    nextHistory = [
      {
        id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        topic,
        errorCategory,
        mistakeType,
        summary,
        timestamp: new Date().toISOString(),
      },
      ...nextHistory,
    ].slice(0, 40);
  }

  return {
    ...withAttempt,
    mistakeHistory: nextHistory,
    detectorChecks: nextChecks,
  };
}

export function analyzeMistakeReport(progress) {
  const history = progress.mistakeHistory || [];
  const checks = progress.detectorChecks || [];
  const perf = analyzePerformance(progress);

  // Tally mistakeType frequency
  const typeCounts = {};
  const topicErrorCounts = {};
  for (const item of history) {
    typeCounts[item.mistakeType] = (typeCounts[item.mistakeType] || 0) + 1;
    topicErrorCounts[item.topic] = (topicErrorCounts[item.topic] || 0) + 1;
  }

  let mostCommonMistake = null;
  for (const [type, count] of Object.entries(typeCounts)) {
    if (!mostCommonMistake || count > mostCommonMistake.count) {
      mostCommonMistake = { type, count };
    }
  }

  const topicsNeedingImprovement = perf.topics
    .filter((t) => t.incorrect > 0 || (topicErrorCounts[t.id] || 0) > 0)
    .map((t) => ({
      ...t,
      mistakes: Math.max(t.incorrect, topicErrorCounts[t.id] || 0),
    }))
    .sort((a, b) => b.mistakes - a.mistakes);

  // Improvement over time from chronological attempts/checks
  const series = checks.length >= 2
    ? checks
    : [...(progress.recentAttempts || [])].reverse();
  let improvementOverTime = {
    hasTrend: false,
    earlierPct: null,
    recentPct: null,
    delta: 0,
    message: 'Complete at least 4 checks to measure improvement over time.',
  };

  if (series.length >= 4) {
    const mid = Math.floor(series.length / 2);
    const earlier = series.slice(0, mid);
    const recent = series.slice(mid);
    const calcPct = (arr) => Math.round((arr.filter((x) => x.correct).length / arr.length) * 100);
    const earlierPct = calcPct(earlier);
    const recentPct = calcPct(recent);
    const delta = recentPct - earlierPct;
    improvementOverTime = {
      hasTrend: true,
      earlierPct,
      recentPct,
      delta,
      message:
        delta > 0
          ? `Improved by +${delta}% (${earlierPct}% → ${recentPct}%)!`
          : delta === 0
            ? `Steady accuracy at ${recentPct}%.`
            : `Recent accuracy dipped by ${Math.abs(delta)}% (${earlierPct}% → ${recentPct}%)—review hints carefully.`,
    };
  }

  const recommendedTopic =
    perf.weakTopics[0] ||
    topicsNeedingImprovement[0] ||
    perf.unpracticed[0] ||
    perf.topics[0];

  return {
    totalMistakes: history.length,
    mostCommonMistake,
    typeCounts,
    topicsNeedingImprovement,
    improvementOverTime,
    recommendedTopic,
  };
}
