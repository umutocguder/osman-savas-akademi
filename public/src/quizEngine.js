/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

/**
 * Evaluates student answers against an exam question set.
 *
 * @param {Array<{ id: string, topic: string, correctAnswer: string, points?: number }>} questions
 * @param {Object<string, string>} studentAnswers Map of questionId -> selectedOption (e.g. { "q1": "C" })
 * @returns {Object} Evaluation summary
 */
export function evaluateQuiz(questions, studentAnswers) {
  if (!Array.isArray(questions) || questions.length === 0) {
    return {
      totalQuestions: 0,
      correctCount: 0,
      wrongCount: 0,
      emptyCount: 0,
      score: 0,
      accuracyRate: 0,
      topicPerformance: {},
      results: []
    };
  }

  let correctCount = 0;
  let wrongCount = 0;
  let emptyCount = 0;
  let totalScore = 0;
  const topicPerformance = {};
  const results = [];

  for (const q of questions) {
    const selected = studentAnswers ? studentAnswers[q.id] : null;
    const isAnswered = selected !== undefined && selected !== null && selected !== '';
    const isCorrect = isAnswered && String(selected).trim().toUpperCase() === String(q.correctAnswer).trim().toUpperCase();
    const isWrong = isAnswered && !isCorrect;

    // Track topic stats
    const topic = q.topic || 'Genel';
    if (!topicPerformance[topic]) {
      topicPerformance[topic] = { total: 0, correct: 0, wrong: 0, empty: 0 };
    }
    topicPerformance[topic].total += 1;

    if (!isAnswered) {
      emptyCount += 1;
      topicPerformance[topic].empty += 1;
    } else if (isCorrect) {
      correctCount += 1;
      totalScore += (q.points || 1);
      topicPerformance[topic].correct += 1;
    } else {
      wrongCount += 1;
      topicPerformance[topic].wrong += 1;
    }

    results.push({
      questionId: q.id,
      topic,
      selectedAnswer: isAnswered ? selected : null,
      correctAnswer: q.correctAnswer,
      isCorrect,
      isAnswered
    });
  }

  const accuracyRate = questions.length > 0
    ? Math.round((correctCount / questions.length) * 100)
    : 0;

  return {
    totalQuestions: questions.length,
    correctCount,
    wrongCount,
    emptyCount,
    score: totalScore,
    accuracyRate,
    topicPerformance,
    results
  };
}

/**
 * Recommends remedial video solution topics based on student weaknesses.
 *
 * @param {Object} topicPerformance
 * @returns {Array<string>} List of weak topics (where success < 60%)
 */
export function getRecommendedWeakTopics(topicPerformance) {
  if (!topicPerformance || typeof topicPerformance !== 'object') return [];

  const recommendations = [];
  for (const [topic, stats] of Object.entries(topicPerformance)) {
    if (stats.total > 0) {
      const rate = stats.correct / stats.total;
      if (rate < 0.6) {
        recommendations.push(topic);
      }
    }
  }
  return recommendations;
}
