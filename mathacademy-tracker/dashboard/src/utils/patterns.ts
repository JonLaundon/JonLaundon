import type { Activity, SessionData, TopicStats } from '../types';
import { getDurationMinutes, getSessions, getTopicStats, percentile, getXPPerMinuteDistribution, getPerformanceByHour } from './analytics';

export interface Insight {
  type: 'info' | 'warning' | 'success' | 'tip';
  title: string;
  description: string;
  metric?: string;
}

export function generateInsights(activities: Activity[]): Insight[] {
  const insights: Insight[] = [];

  if (activities.length < 5) return insights;

  // Fatigue detection
  const sessions = getSessions(activities);
  const fatigueInsight = detectFatigue(sessions);
  if (fatigueInsight) insights.push(fatigueInsight);

  // Optimal study times
  const timeInsight = detectOptimalStudyTime(activities);
  if (timeInsight) insights.push(timeInsight);

  // Struggling topics
  const topicStats = getTopicStats(activities);
  const struggles = detectStruggles(topicStats);
  insights.push(...struggles);

  // Review timing
  const reviewInsight = detectReviewNeeds(topicStats);
  if (reviewInsight) insights.push(reviewInsight);

  // Pace tracking
  const paceInsight = detectPace(activities);
  if (paceInsight) insights.push(paceInsight);

  // Consistency
  const consistencyInsight = detectConsistency(activities);
  if (consistencyInsight) insights.push(consistencyInsight);

  // Review ratio
  const ratioInsight = detectReviewRatio(activities);
  if (ratioInsight) insights.push(ratioInsight);

  // XP/min percentiles
  const effInsight = detectEfficiency(activities);
  if (effInsight) insights.push(effInsight);

  return insights;
}

function detectFatigue(sessions: SessionData[]): Insight | null {
  const longSessions = sessions.filter((s) => s.totalMinutes > 30);
  if (longSessions.length < 3) return null;

  let declineCount = 0;
  for (const session of longSessions) {
    const acts = session.activities;
    if (acts.length < 4) continue;

    const firstHalf = acts.slice(0, Math.floor(acts.length / 2));
    const secondHalf = acts.slice(Math.floor(acts.length / 2));

    const firstRate = firstHalf.reduce((s, a) => s + a.pointsAwarded, 0) /
      Math.max(firstHalf.reduce((s, a) => s + getDurationMinutes(a), 0), 1);
    const secondRate = secondHalf.reduce((s, a) => s + a.pointsAwarded, 0) /
      Math.max(secondHalf.reduce((s, a) => s + getDurationMinutes(a), 0), 1);

    if (secondRate < firstRate * 0.85) declineCount++;
  }

  if (declineCount > longSessions.length * 0.5) {
    return {
      type: 'warning',
      title: 'Fatigue Detected',
      description: 'Your performance tends to drop in the second half of longer sessions. Consider taking breaks every 30-40 minutes.',
      metric: `${Math.round((declineCount / longSessions.length) * 100)}% of long sessions show decline`,
    };
  }
  return null;
}

function detectOptimalStudyTime(activities: Activity[]): Insight | null {
  const hourly = getPerformanceByHour(activities);
  const withData = hourly.filter((h) => h.count >= 3);
  if (withData.length < 3) return null;

  const best = withData.reduce((a, b) => (a.xpPerMin > b.xpPerMin ? a : b));
  const avg = withData.reduce((s, h) => s + h.xpPerMin, 0) / withData.length;

  if (best.xpPerMin > avg * 1.15) {
    const hour = best.hour;
    const label = hour < 12 ? `${hour || 12}am` : `${hour === 12 ? 12 : hour - 12}pm`;
    const improvement = Math.round(((best.xpPerMin - avg) / avg) * 100);
    return {
      type: 'tip',
      title: 'Optimal Study Time',
      description: `You're ${improvement}% more efficient around ${label} compared to your average.`,
      metric: `${best.xpPerMin.toFixed(1)} XP/min at ${label}`,
    };
  }
  return null;
}

function detectStruggles(topicStats: TopicStats[]): Insight[] {
  const medianDuration = percentile(topicStats.map((t) => t.avgDuration), 50);
  const struggling = topicStats.filter(
    (t) => t.successRate < 70 && t.avgDuration > medianDuration * 2,
  );

  return struggling.slice(0, 3).map((t) => ({
    type: 'warning' as const,
    title: `Struggling: ${t.topicName}`,
    description: `Low success rate (${t.successRate.toFixed(0)}%) with high time investment. Consider reviewing prerequisites.`,
    metric: `${t.count} attempts, ${t.avgDuration.toFixed(0)}min avg`,
  }));
}

function detectReviewNeeds(topicStats: TopicStats[]): Insight | null {
  const now = Date.now();
  const staleTopics = topicStats.filter((t) => {
    const daysSince = (now - new Date(t.lastPracticed).getTime()) / 86400000;
    return daysSince > 14 && t.count <= 2;
  });

  if (staleTopics.length > 0) {
    return {
      type: 'tip',
      title: 'Topics Due for Review',
      description: `${staleTopics.length} topic${staleTopics.length > 1 ? 's have' : ' has'} not been practised in over 2 weeks and may benefit from review.`,
      metric: staleTopics.slice(0, 3).map((t) => t.topicName).join(', '),
    };
  }
  return null;
}

function detectPace(activities: Activity[]): Insight | null {
  const last7 = activities.filter((a) => {
    const d = (Date.now() - new Date(a.completed).getTime()) / 86400000;
    return d <= 7;
  });
  const prev7 = activities.filter((a) => {
    const d = (Date.now() - new Date(a.completed).getTime()) / 86400000;
    return d > 7 && d <= 14;
  });

  if (prev7.length === 0) return null;

  const currentXP = last7.reduce((s, a) => s + a.pointsAwarded, 0);
  const prevXP = prev7.reduce((s, a) => s + a.pointsAwarded, 0);
  const change = ((currentXP - prevXP) / Math.max(prevXP, 1)) * 100;

  if (Math.abs(change) > 15) {
    return {
      type: change > 0 ? 'success' : 'warning',
      title: change > 0 ? 'Pace Increasing' : 'Pace Declining',
      description: `Your XP this week is ${Math.abs(Math.round(change))}% ${change > 0 ? 'higher' : 'lower'} than last week.`,
      metric: `${currentXP} XP (was ${prevXP} XP)`,
    };
  }
  return null;
}

function detectConsistency(activities: Activity[]): Insight | null {
  const last30 = activities.filter((a) => {
    const d = (Date.now() - new Date(a.completed).getTime()) / 86400000;
    return d <= 30;
  });

  const dailyXP = new Map<string, number>();
  for (const a of last30) {
    const date = new Date(a.completed).toISOString().slice(0, 10);
    dailyXP.set(date, (dailyXP.get(date) ?? 0) + a.pointsAwarded);
  }

  const activeDays = dailyXP.size;
  const ratio = activeDays / 30;

  if (ratio >= 0.8) {
    return {
      type: 'success',
      title: 'Great Consistency',
      description: `You've studied ${activeDays} out of the last 30 days. Consistent practice leads to better retention.`,
      metric: `${Math.round(ratio * 100)}% active days`,
    };
  } else if (ratio < 0.4) {
    return {
      type: 'warning',
      title: 'Low Consistency',
      description: `You've only studied ${activeDays} out of the last 30 days. Try to study more regularly for better results.`,
      metric: `${Math.round(ratio * 100)}% active days`,
    };
  }
  return null;
}

function detectReviewRatio(activities: Activity[]): Insight | null {
  const last30 = activities.filter((a) => {
    const d = (Date.now() - new Date(a.completed).getTime()) / 86400000;
    return d <= 30;
  });

  if (last30.length < 10) return null;

  const reviews = last30.filter((a) => a.type === 'Review');
  const ratio = reviews.length / last30.length;

  if (ratio > 0.7) {
    return {
      type: 'info',
      title: 'High Review Ratio',
      description: `${Math.round(ratio * 100)}% of your recent activities are reviews. Consider balancing with new lessons.`,
      metric: `${reviews.length}/${last30.length} activities`,
    };
  }
  return null;
}

function detectEfficiency(activities: Activity[]): Insight | null {
  const dist = getXPPerMinuteDistribution(activities);
  if (dist.length < 10) return null;

  const p50 = percentile(dist, 50);
  const p75 = percentile(dist, 75);

  return {
    type: 'info',
    title: 'Efficiency Benchmark',
    description: `Your median efficiency is ${p50.toFixed(1)} XP/min. Top 25% of your sessions achieve ${p75.toFixed(1)} XP/min or more.`,
    metric: `Median: ${p50.toFixed(1)}, 75th: ${p75.toFixed(1)} XP/min`,
  };
}
