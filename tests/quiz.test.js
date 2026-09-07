/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

import test from 'node:test';
import assert from 'node:assert';
import { evaluateQuiz, getRecommendedWeakTopics } from '../src/quizEngine.js';

const mockQuestions = [
  { id: 'q1', topic: 'Madenler', correctAnswer: 'C', points: 2 },
  { id: 'q2', topic: 'Yer Şekilleri', correctAnswer: 'E', points: 2 },
  { id: 'q3', topic: 'İklim', correctAnswer: 'A', points: 2 }
];

test('Quiz evaluation with 100% correct answers', () => {
  const answers = { q1: 'C', q2: 'E', q3: 'A' };
  const report = evaluateQuiz(mockQuestions, answers);

  assert.strictEqual(report.totalQuestions, 3);
  assert.strictEqual(report.correctCount, 3);
  assert.strictEqual(report.wrongCount, 0);
  assert.strictEqual(report.score, 6);
  assert.strictEqual(report.accuracyRate, 100);
});

test('Quiz evaluation with wrong and empty answers', () => {
  const answers = { q1: 'C', q2: 'A' }; // q3 left empty
  const report = evaluateQuiz(mockQuestions, answers);

  assert.strictEqual(report.correctCount, 1);
  assert.strictEqual(report.wrongCount, 1);
  assert.strictEqual(report.emptyCount, 1);
  assert.strictEqual(report.score, 2);
  assert.strictEqual(report.accuracyRate, 33);
});

test('Weak topic recommendation based on accuracy threshold', () => {
  const topicStats = {
    Madenler: { total: 4, correct: 4, wrong: 0 },
    İklim: { total: 5, correct: 1, wrong: 4 } // 20% < 60%
  };

  const weak = getRecommendedWeakTopics(topicStats);
  assert.deepStrictEqual(weak, ['İklim']);
});
