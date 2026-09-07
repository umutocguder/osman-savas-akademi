/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

import { extractYouTubeId, buildEmbedUrl } from './youtubeParser.js';

/**
 * Validates and formats a live stream announcement.
 *
 * @param {Object} broadcastData
 * @param {string} broadcastData.title
 * @param {string} broadcastData.youtubeUrl
 * @param {string|Date} broadcastData.scheduledTime
 * @param {string} [broadcastData.topic]
 * @returns {Object} Validated stream payload
 */
export function createBroadcastEntry(broadcastData) {
  if (!broadcastData || !broadcastData.title) {
    throw new Error('Broadcast title is required');
  }

  const videoId = extractYouTubeId(broadcastData.youtubeUrl);
  if (!videoId) {
    throw new Error('Valid YouTube URL or Video ID is required');
  }

  const scheduledDate = new Date(broadcastData.scheduledTime);
  if (isNaN(scheduledDate.getTime())) {
    throw new Error('Invalid scheduled time provided');
  }

  return {
    id: `stream_${Date.now()}_${videoId}`,
    title: broadcastData.title.trim(),
    topic: (broadcastData.topic || 'Coğrafya Genel Tekrar').trim(),
    videoId,
    embedUrl: buildEmbedUrl(videoId, { isLive: true }),
    scheduledTime: scheduledDate.toISOString(),
    isLiveNow: false,
    viewerCount: 0,
    questionsReceived: []
  };
}

/**
 * Computes remaining time until a broadcast or determines live status.
 *
 * @param {string|Date} scheduledTime
 * @param {Date} [currentTime=new Date()]
 * @returns {{ isPast: boolean, isLive: boolean, totalSecondsRemaining: number, formatted: string }}
 */
export function getBroadcastStatus(scheduledTime, currentTime = new Date()) {
  const target = new Date(scheduledTime);
  const now = new Date(currentTime);
  const diffMs = target.getTime() - now.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  // If stream scheduled within past 2 hours, consider active stream window
  if (diffSec <= 0) {
    const hoursPast = Math.abs(diffSec) / 3600;
    const isLive = hoursPast <= 2.5; // active window
    return {
      isPast: true,
      isLive,
      totalSecondsRemaining: 0,
      formatted: isLive ? 'CANLI YAYINDA' : 'YAYIN TAMAMLANDI'
    };
  }

  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;

  let formatted = '';
  if (days > 0) {
    formatted = `${days} gün ${hours} sa`;
  } else if (hours > 0) {
    formatted = `${hours} sa ${minutes} dk`;
  } else {
    formatted = `${minutes} dk ${seconds} sn`;
  }

  return {
    isPast: false,
    isLive: false,
    totalSecondsRemaining: diffSec,
    formatted
  };
}

/**
 * Sanitizes and validates a student question submitted during live broadcast.
 *
 * @param {Object} input
 * @param {string} input.studentName
 * @param {string} input.questionText
 * @returns {Object} Sanitized question object
 */
export function sanitizeStudentQuestion(input) {
  if (!input || !input.questionText) {
    throw new Error('Question text cannot be empty');
  }

  const rawName = (input.studentName || 'Öğrenci').trim();
  const rawText = input.questionText.trim();

  if (rawText.length < 5) {
    throw new Error('Question must be at least 5 characters long');
  }

  // Basic HTML entity escaping for XSS protection
  const cleanName = rawName.slice(0, 40).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

  const cleanText = rawText.slice(0, 500).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

  return {
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    studentName: cleanName,
    questionText: cleanText,
    timestamp: new Date().toISOString(),
    isAnsweredByTeacher: false
  };
}
