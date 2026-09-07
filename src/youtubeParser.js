/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

/**
 * Extracts standard 11-character YouTube video ID from various URL formats.
 * Supports standard watch, short URL, embed, live, and clean ID strings.
 *
 * @param {string} urlOrId
 * @returns {string|null} 11-char video ID or null if invalid
 */
export function extractYouTubeId(urlOrId) {
  if (!urlOrId || typeof urlOrId !== 'string') return null;

  const trimmed = urlOrId.trim();

  // If already an 11-character alphanumeric/dash/underscore ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // Regex covering:
  // - youtube.com/watch?v=ID
  // - youtu.be/ID
  // - youtube.com/embed/ID
  // - youtube.com/live/ID
  // - youtube.com/shorts/ID
  const patterns = [
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?(?:.*&)?v=([a-zA-Z0-9_-]{11})/,
    /(?:https?:\/\/)?youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/live\/([a-zA-Z0-9_-]{11})/,
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

/**
 * Constructs a secure, responsive YouTube embed URL.
 *
 * @param {string} videoId
 * @param {Object} [options={}]
 * @param {boolean} [options.autoplay=false]
 * @param {number} [options.start=0]
 * @param {boolean} [options.isLive=false]
 * @returns {string}
 */
export function buildEmbedUrl(videoId, options = {}) {
  const cleanId = extractYouTubeId(videoId);
  if (!cleanId) return '';

  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    enablejsapi: '1'
  });

  if (options.autoplay) params.set('autoplay', '1');
  if (options.start && options.start > 0) params.set('start', String(options.start));
  if (options.isLive) params.set('live', '1');

  return `https://www.youtube.com/embed/${cleanId}?${params.toString()}`;
}

/**
 * Generates thumbnail URLs for a YouTube video.
 *
 * @param {string} videoId
 * @returns {{ hq: string, mq: string, maxres: string }}
 */
export function getYouTubeThumbnails(videoId) {
  const cleanId = extractYouTubeId(videoId);
  if (!cleanId) {
    return { hq: '', mq: '', maxres: '' };
  }

  return {
    hq: `https://img.youtube.com/vi/${cleanId}/hqdefault.jpg`,
    mq: `https://img.youtube.com/vi/${cleanId}/mqdefault.jpg`,
    maxres: `https://img.youtube.com/vi/${cleanId}/maxresdefault.jpg`
  };
}
