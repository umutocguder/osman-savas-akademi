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
import { extractYouTubeId, buildEmbedUrl, getYouTubeThumbnails } from '../src/youtubeParser.js';

test('YouTube ID extraction from various formats', () => {
  const targetId = 'gT8wN1h46c8';

  assert.strictEqual(extractYouTubeId(`https://www.youtube.com/watch?v=${targetId}`), targetId);
  assert.strictEqual(extractYouTubeId(`https://youtu.be/${targetId}`), targetId);
  assert.strictEqual(extractYouTubeId(`https://www.youtube.com/embed/${targetId}`), targetId);
  assert.strictEqual(extractYouTubeId(`https://www.youtube.com/live/${targetId}`), targetId);
  assert.strictEqual(extractYouTubeId(targetId), targetId);

  // Invalid formats should return null
  assert.strictEqual(extractYouTubeId(''), null);
  assert.strictEqual(extractYouTubeId(null), null);
  assert.strictEqual(extractYouTubeId('invalid-url-here'), null);
});

test('Secure embed URL builder', () => {
  const videoId = 'gT8wN1h46c8';
  const embedUrl = buildEmbedUrl(videoId, { autoplay: true, start: 45 });

  assert.ok(embedUrl.startsWith(`https://www.youtube.com/embed/${videoId}`));
  assert.ok(embedUrl.includes('autoplay=1'));
  assert.ok(embedUrl.includes('start=45'));
  assert.ok(embedUrl.includes('rel=0'));
});

test('YouTube thumbnail generation', () => {
  const videoId = 'gT8wN1h46c8';
  const thumbs = getYouTubeThumbnails(videoId);

  assert.strictEqual(thumbs.hq, `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`);
  assert.strictEqual(thumbs.maxres, `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`);
});
