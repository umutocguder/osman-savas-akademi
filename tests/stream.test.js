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
import { createBroadcastEntry, getBroadcastStatus, sanitizeStudentQuestion } from '../src/streamManager.js';

test('Broadcast entry creation with valid YouTube video', () => {
  const entry = createBroadcastEntry({
    title: 'KPSS 2026 Canlı Yayın Soru Kampı',
    youtubeUrl: 'https://www.youtube.com/watch?v=gT8wN1h46c8',
    scheduledTime: new Date(Date.now() + 3600000).toISOString(),
    topic: 'Madenler & Enerji'
  });

  assert.ok(entry.id.startsWith('stream_'));
  assert.strictEqual(entry.videoId, 'gT8wN1h46c8');
  assert.strictEqual(entry.title, 'KPSS 2026 Canlı Yayın Soru Kampı');
  assert.ok(entry.embedUrl.includes('live=1'));
});

test('Broadcast countdown status computation', () => {
  const futureTime = new Date(Date.now() + 7200 * 1000); // 2 hours
  const status = getBroadcastStatus(futureTime);

  assert.strictEqual(status.isPast, false);
  assert.strictEqual(status.isLive, false);
  assert.ok(status.totalSecondsRemaining > 7100);
  assert.ok(status.formatted.includes('sa'));
});

test('Student question sanitization and XSS escaping', () => {
  const maliciousInput = {
    studentName: 'Ali <script>alert(1)</script>',
    questionText: 'Hocam <b>bor</b> madeni ihracatımız ne kadar? "Test" & <script>'
  };

  const clean = sanitizeStudentQuestion(maliciousInput);
  assert.ok(!clean.studentName.includes('<script>'));
  assert.ok(clean.studentName.includes('&lt;script&gt;'));
  assert.ok(!clean.questionText.includes('<script>'));
  assert.ok(clean.questionText.includes('&lt;script&gt;'));
  assert.ok(clean.questionText.includes('&quot;Test&quot;'));
});
