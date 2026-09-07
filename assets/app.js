/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

import { extractYouTubeId, buildEmbedUrl, getYouTubeThumbnails } from '../src/youtubeParser.js';
import { evaluateQuiz, getRecommendedWeakTopics } from '../src/quizEngine.js';
import { createBroadcastEntry, getBroadcastStatus, sanitizeStudentQuestion } from '../src/streamManager.js';
import {
  GEOGRAPHY_TOPICS,
  EXAM_CATEGORIES,
  INITIAL_VIDEOS,
  INITIAL_QUIZ_QUESTIONS,
  INITIAL_PDF_NOTES,
  DEFAULT_ACTIVE_STREAM
} from '../src/catalogData.js';

// State management with localStorage persistence
const STATE_KEYS = {
  STREAM: 'osa_active_stream',
  VIDEOS: 'osa_video_vault',
  QUESTIONS: 'osa_live_questions',
  BOOKMARKS: 'osa_bookmarked_videos',
  STUDENT_ANSWERS: 'osa_quiz_answers'
};

class AppState {
  constructor() {
    this.stream = this.load(STATE_KEYS.STREAM, DEFAULT_ACTIVE_STREAM);
    this.videos = this.load(STATE_KEYS.VIDEOS, INITIAL_VIDEOS);
    this.liveQuestions = this.load(STATE_KEYS.QUESTIONS, [
      {
        id: 'q_sample_1',
        studentName: 'Merve Yılmaz (KPSS Lisans)',
        questionText: 'Hocam linyit ile çalışan termik santrallerde Soma ve Afşin-Elbistan farkını canlıda bir daha tekrar eder misiniz?',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        isAnsweredByTeacher: true
      },
      {
        id: 'q_sample_2',
        studentName: 'Burak Demir (ÖABT Coğrafya)',
        questionText: 'Falezlerin ve deltaların oluşma şartlarındaki kıyı derinliği farkını sınavda nasıl ayırt edelim?',
        timestamp: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
        isAnsweredByTeacher: false
      }
    ]);
    this.bookmarks = new Set(this.load(STATE_KEYS.BOOKMARKS, []));
    this.studentAnswers = this.load(STATE_KEYS.STUDENT_ANSWERS, {});
    this.selectedExam = 'all';
    this.selectedTopic = 'all';
    this.searchQuery = '';
  }

  load(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch {
      return fallback;
    }
  }

  save(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.warn('Storage save failed:', e);
    }
  }

  setStream(newStream) {
    this.stream = newStream;
    this.save(STATE_KEYS.STREAM, newStream);
  }

  addVideo(videoData) {
    this.videos.unshift(videoData);
    this.save(STATE_KEYS.VIDEOS, this.videos);
  }

  addQuestion(q) {
    this.liveQuestions.unshift(q);
    this.save(STATE_KEYS.QUESTIONS, this.liveQuestions);
  }

  toggleAnswered(qId) {
    const q = this.liveQuestions.find(item => item.id === qId);
    if (q) {
      q.isAnsweredByTeacher = !q.isAnsweredByTeacher;
      this.save(STATE_KEYS.QUESTIONS, this.liveQuestions);
    }
  }

  toggleBookmark(vidId) {
    if (this.bookmarks.has(vidId)) {
      this.bookmarks.delete(vidId);
    } else {
      this.bookmarks.add(vidId);
    }
    this.save(STATE_KEYS.BOOKMARKS, Array.from(this.bookmarks));
  }

  saveAnswer(qId, option) {
    this.studentAnswers[qId] = option;
    this.save(STATE_KEYS.STUDENT_ANSWERS, this.studentAnswers);
  }
}

const state = new AppState();

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  renderHeaderStatus();
  renderLiveStreamSection();
  renderTopicPills();
  renderVideoCatalog();
  renderQuizModule();
  renderNotesAndMaps();
  setupEventListeners();
  startCountdownTimer();
});

// 1. Header & Live Status
function renderHeaderStatus() {
  const badge = document.getElementById('header-live-badge');
  if (!badge) return;

  if (state.stream && state.stream.isLiveNow) {
    badge.innerHTML = `
      <span class="relative flex h-3 w-3 mr-2">
        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
        <span class="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
      </span>
      <span class="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">Canlı Yayında</span>
    `;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

// 2. Live Stream & Interactive Q&A
function renderLiveStreamSection() {
  const container = document.getElementById('live-stream-player');
  const infoTitle = document.getElementById('live-stream-title');
  const infoTopic = document.getElementById('live-stream-topic');
  const viewersBadge = document.getElementById('live-viewers-count');
  const chatList = document.getElementById('live-chat-messages');

  if (state.stream && container) {
    const embedUrl = buildEmbedUrl(state.stream.videoId, { isLive: true });
    container.innerHTML = `
      <iframe
        class="w-full h-full rounded-2xl shadow-2xl"
        src="${embedUrl}"
        title="${state.stream.title}"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen>
      </iframe>
    `;
    if (infoTitle) infoTitle.textContent = state.stream.title;
    if (infoTopic) infoTopic.textContent = state.stream.topic;
    if (viewersBadge) viewersBadge.textContent = `${state.stream.viewerCount || 340} Öğrenci Yayında`;
  }

  renderLiveQuestions();
}

function renderLiveQuestions() {
  const chatList = document.getElementById('live-chat-messages');
  if (!chatList) return;

  if (state.liveQuestions.length === 0) {
    chatList.innerHTML = `
      <div class="text-center py-8 text-slate-400 text-sm">
        Henüz soru sorulmadı. Yayını izlerken aklına takılan soruyu hemen Osman Hoca'ya gönder!
      </div>
    `;
    return;
  }

  chatList.innerHTML = state.liveQuestions.map(q => `
    <div class="p-3.5 rounded-xl border ${q.isAnsweredByTeacher ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800' : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60'} transition">
      <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
        <span class="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
          <i data-lucide="user" class="w-3.5 h-3.5 text-indigo-500"></i> ${q.studentName}
        </span>
        <span class="text-[11px]">${new Date(q.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <p class="text-sm text-slate-700 dark:text-slate-300 leading-snug">${q.questionText}</p>
      <div class="mt-2 flex items-center justify-between text-xs">
        ${q.isAnsweredByTeacher
          ? '<span class="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium text-[11px]"><i data-lucide="check-circle" class="w-3 h-3"></i> Osman Hoca Cevapladı</span>'
          : '<span class="text-amber-600 dark:text-amber-400 text-[11px] flex items-center gap-1"><i data-lucide="clock" class="w-3 h-3"></i> Sırada Bekliyor</span>'}
      </div>
    </div>
  `).join('');

  if (window.lucide) window.lucide.createIcons();
}

// 3. Topic Pills & Filters
function renderTopicPills() {
  const container = document.getElementById('topic-filter-pills');
  if (!container) return;

  let html = `
    <button data-topic="all" class="topic-pill px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${state.selectedTopic === 'all' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}">
      Tüm Konular (${state.videos.length})
    </button>
  `;

  html += GEOGRAPHY_TOPICS.map(t => {
    const isSelected = state.selectedTopic === t.id;
    return `
      <button data-topic="${t.id}" class="topic-pill px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${isSelected ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}">
        ${t.name}
      </button>
    `;
  }).join('');

  container.innerHTML = html;

  container.querySelectorAll('.topic-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedTopic = btn.getAttribute('data-topic');
      renderTopicPills();
      renderVideoCatalog();
    });
  });
}

// 4. Video Catalog
function renderVideoCatalog() {
  const grid = document.getElementById('video-catalog-grid');
  if (!grid) return;

  const filtered = state.videos.filter(v => {
    const matchTopic = state.selectedTopic === 'all' || v.topicId === state.selectedTopic;
    const matchExam = state.selectedExam === 'all' || v.examCategory === state.selectedExam;
    const matchSearch = !state.searchQuery ||
      v.title.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
      v.description.toLowerCase().includes(state.searchQuery.toLowerCase());
    return matchTopic && matchExam && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center">
        <div class="w-16 h-16 mx-auto mb-4 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400">
          <i data-lucide="video-off" class="w-8 h-8"></i>
        </div>
        <h4 class="text-base font-bold text-slate-800 dark:text-white">Aradığınız kriterde soru çözümü bulunamadı</h4>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Filtreleri temizleyebilir veya diğer konulara göz atabilirsiniz.</p>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  grid.innerHTML = filtered.map(v => {
    const thumbs = getYouTubeThumbnails(v.youtubeId);
    const isBookmarked = state.bookmarks.has(v.id);

    return `
      <div class="group bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 overflow-hidden hover:shadow-xl hover:border-indigo-500/50 transition duration-300 flex flex-col">
        <div class="relative aspect-video bg-slate-900 overflow-hidden cursor-pointer play-video-trigger" data-id="${v.id}">
          <img src="${thumbs.hq}" alt="${v.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90 group-hover:opacity-100" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
          
          <div class="absolute top-3 left-3 bg-indigo-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider shadow">
            ${v.questionCount} Soru Çözümü
          </div>

          <div class="absolute top-3 right-3 flex items-center gap-1.5">
            <button class="bookmark-trigger w-8 h-8 rounded-lg bg-black/40 backdrop-blur-md text-white hover:text-amber-400 transition flex items-center justify-center" data-id="${v.id}" title="Kaydet">
              <i data-lucide="bookmark" class="w-4 h-4 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}"></i>
            </button>
          </div>

          <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
            <span class="bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md font-mono">${v.duration}</span>
            <span class="text-indigo-300 font-medium">${v.topicName}</span>
          </div>

          <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 bg-indigo-950/40 backdrop-blur-[2px]">
            <div class="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition">
              <i data-lucide="play" class="w-6 h-6 fill-white ml-1"></i>
            </div>
          </div>
        </div>

        <div class="p-5 flex-1 flex flex-col justify-between">
          <div>
            <h3 class="font-bold text-slate-900 dark:text-white text-base line-clamp-2 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer play-video-trigger" data-id="${v.id}">
              ${v.title}
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
              ${v.description}
            </p>
          </div>

          <div class="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
            <button class="play-video-trigger inline-flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition" data-id="${v.id}">
              <i data-lucide="play-circle" class="w-4 h-4"></i> Çözümü İzle
            </button>
            <a href="${v.pdfUrl}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition">
              <i data-lucide="file-text" class="w-3.5 h-3.5 text-amber-500"></i> PDF Soru Föyü
            </a>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons();

  // Attach triggers
  grid.querySelectorAll('.play-video-trigger').forEach(el => {
    el.addEventListener('click', () => {
      const vidId = el.getAttribute('data-id');
      const video = state.videos.find(v => v.id === vidId);
      if (video) openVideoModal(video);
    });
  });

  grid.querySelectorAll('.bookmark-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const vidId = btn.getAttribute('data-id');
      state.toggleBookmark(vidId);
      renderVideoCatalog();
    });
  });
}

// 5. Video Player Modal
function openVideoModal(video) {
  const modal = document.getElementById('video-modal');
  const iframeContainer = document.getElementById('modal-video-frame-container');
  const modalTitle = document.getElementById('modal-video-title');
  const modalTopic = document.getElementById('modal-video-topic');
  const modalDesc = document.getElementById('modal-video-desc');

  if (!modal) return;

  const embedUrl = buildEmbedUrl(video.youtubeId, { autoplay: true });
  if (iframeContainer) {
    iframeContainer.innerHTML = `
      <iframe
        class="w-full h-full rounded-xl"
        src="${embedUrl}"
        title="${video.title}"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen>
      </iframe>
    `;
  }
  if (modalTitle) modalTitle.textContent = video.title;
  if (modalTopic) modalTopic.textContent = `${video.topicName} • ${video.duration}`;
  if (modalDesc) modalDesc.textContent = video.description;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeVideoModal() {
  const modal = document.getElementById('video-modal');
  const iframeContainer = document.getElementById('modal-video-frame-container');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  if (iframeContainer) iframeContainer.innerHTML = '';
}

// 6. Interactive Quiz & Practice Exam
let currentQuestionIndex = 0;

function renderQuizModule() {
  const container = document.getElementById('quiz-question-card');
  const counterEl = document.getElementById('quiz-counter');
  const statsEl = document.getElementById('quiz-scoreboard');
  if (!container) return;

  const q = INITIAL_QUIZ_QUESTIONS[currentQuestionIndex];
  if (!q) return;

  if (counterEl) {
    counterEl.textContent = `Soru ${currentQuestionIndex + 1} / ${INITIAL_QUIZ_QUESTIONS.length}`;
  }

  const selectedAnswer = state.studentAnswers[q.id];
  const isAnswered = selectedAnswer !== undefined;

  let optionsHtml = q.options.map(opt => {
    let optClasses = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-indigo-500';

    if (isAnswered) {
      if (opt.key === q.correctAnswer) {
        optClasses = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 font-bold';
      } else if (opt.key === selectedAnswer && selectedAnswer !== q.correctAnswer) {
        optClasses = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200';
      } else {
        optClasses = 'border-slate-200 dark:border-slate-700 opacity-50 bg-slate-50 dark:bg-slate-900/40 text-slate-500';
      }
    }

    return `
      <button class="quiz-option-btn w-full p-4 rounded-xl border text-left flex items-start gap-3.5 transition duration-200 ${optClasses}" data-key="${opt.key}" ${isAnswered ? 'disabled' : ''}>
        <span class="w-7 h-7 rounded-lg border flex items-center justify-center font-bold text-xs shrink-0 ${isAnswered && opt.key === q.correctAnswer ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'}">
          ${opt.key}
        </span>
        <span class="text-sm pt-0.5 leading-snug">${opt.text}</span>
      </button>
    `;
  }).join('');

  let explanationHtml = '';
  if (isAnswered) {
    const isCorrect = selectedAnswer === q.correctAnswer;
    explanationHtml = `
      <div class="mt-6 p-4 rounded-xl border ${isCorrect ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800' : 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'}">
        <div class="flex items-center gap-2 font-bold text-sm ${isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}">
          <i data-lucide="${isCorrect ? 'check-circle-2' : 'alert-circle'}" class="w-5 h-5"></i>
          ${isCorrect ? 'Tebrikler, Doğru Cevap!' : `Yanlış Cevap. Doğru Seçenek: ${q.correctAnswer}`}
        </div>
        <p class="text-xs text-slate-700 dark:text-slate-300 mt-2 leading-relaxed font-sans">
          <strong>Osman Hoca Çözümü & Şifresi:</strong> ${q.explanation}
        </p>
        <div class="mt-3 flex items-center gap-3">
          <button class="quiz-jump-video text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1.5" data-vid="${q.relatedVideoId}">
            <i data-lucide="play" class="w-3.5 h-3.5 fill-indigo-600"></i> Bu Sorunun Video Çözümüne Git (${q.videoTimestamp})
          </button>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="mb-4 flex items-center justify-between">
      <span class="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60">
        ${q.topic}
      </span>
      <span class="text-xs text-slate-400 font-mono">ÖSYM Formatı</span>
    </div>
    
    <p class="text-base font-semibold text-slate-900 dark:text-white leading-relaxed mb-6">
      ${q.question}
    </p>

    <div class="space-y-3">
      ${optionsHtml}
    </div>

    ${explanationHtml}

    <div class="mt-6 flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
      <button id="quiz-prev-btn" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition ${currentQuestionIndex === 0 ? 'opacity-40 pointer-events-none' : ''}">
        ← Önceki Soru
      </button>
      <button id="quiz-next-btn" class="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 transition">
        ${currentQuestionIndex === INITIAL_QUIZ_QUESTIONS.length - 1 ? 'Testi Bitir' : 'Sonraki Soru →'}
      </button>
    </div>
  `;

  // Update Scoreboard
  const evalResult = evaluateQuiz(INITIAL_QUIZ_QUESTIONS, state.studentAnswers);
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="grid grid-cols-4 gap-2 text-center">
        <div class="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <div class="text-[10px] text-slate-400 uppercase font-semibold">Toplam</div>
          <div class="text-sm font-bold text-slate-900 dark:text-white mt-0.5">${evalResult.totalQuestions}</div>
        </div>
        <div class="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800/60">
          <div class="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-semibold">Doğru</div>
          <div class="text-sm font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">${evalResult.correctCount}</div>
        </div>
        <div class="p-2.5 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-800/60">
          <div class="text-[10px] text-rose-600 dark:text-rose-400 uppercase font-semibold">Yanlış</div>
          <div class="text-sm font-bold text-rose-700 dark:text-rose-300 mt-0.5">${evalResult.wrongCount}</div>
        </div>
        <div class="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-200 dark:border-indigo-800/60">
          <div class="text-[10px] text-indigo-600 dark:text-indigo-400 uppercase font-semibold">Başarı</div>
          <div class="text-sm font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">%${evalResult.accuracyRate}</div>
        </div>
      </div>
    `;
  }

  if (window.lucide) window.lucide.createIcons();

  // Attach Quiz Click Handlers
  container.querySelectorAll('.quiz-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const selectedKey = btn.getAttribute('data-key');
      state.saveAnswer(q.id, selectedKey);
      renderQuizModule();
    });
  });

  const prevBtn = document.getElementById('quiz-prev-btn');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuizModule();
      }
    });
  }

  const nextBtn = document.getElementById('quiz-next-btn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentQuestionIndex < INITIAL_QUIZ_QUESTIONS.length - 1) {
        currentQuestionIndex++;
        renderQuizModule();
      } else {
        alert(`Test tamamlandı! Başarı Oranınız: %${evalResult.accuracyRate}. Osman Hoca'nın diğer soru çözüm videolarını incelemeyi unutmayın!`);
      }
    });
  }

  container.querySelectorAll('.quiz-jump-video').forEach(btn => {
    btn.addEventListener('click', () => {
      const vidId = btn.getAttribute('data-vid');
      const vid = state.videos.find(v => v.id === vidId);
      if (vid) openVideoModal(vid);
    });
  });
}

// 7. PDF Notes and Maps
function renderNotesAndMaps() {
  const notesContainer = document.getElementById('pdf-notes-list');
  if (!notesContainer) return;

  notesContainer.innerHTML = INITIAL_PDF_NOTES.map(note => `
    <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between hover:shadow-md transition">
      <div class="flex items-center gap-3.5">
        <div class="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
          <i data-lucide="file-text" class="w-5 h-5"></i>
        </div>
        <div>
          <h4 class="font-bold text-slate-900 dark:text-white text-sm">${note.title}</h4>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-2">
            <span>${note.topic}</span> • <span>${note.pageCount} Sayfa</span> • <span>${note.fileSize}</span>
          </div>
        </div>
      </div>
      <a href="${note.fileUrl}" onclick="alert('${note.title} PDF dosyası hazırlanıyor ve indirme başlıyor...'); return false;" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-indigo-600 hover:text-white dark:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition flex items-center gap-1.5">
        <i data-lucide="download" class="w-3.5 h-3.5"></i> İndir
      </a>
    </div>
  `).join('');

  if (window.lucide) window.lucide.createIcons();
}

// 8. Event Listeners & Modals
function setupEventListeners() {
  // Live Stream Question Form Submission
  const questionForm = document.getElementById('ask-question-form');
  if (questionForm) {
    questionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('student-name-input');
      const textInput = document.getElementById('student-question-input');

      try {
        const cleanQ = sanitizeStudentQuestion({
          studentName: nameInput ? nameInput.value : '',
          questionText: textInput ? textInput.value : ''
        });

        state.addQuestion(cleanQ);
        if (textInput) textInput.value = '';
        renderLiveQuestions();
        alert('Sorunuz başarıyla Osman Hoca’nın canlı yayın ekranına iletildi!');
      } catch (err) {
        alert(err.message || 'Lütfen geçerli bir soru yazın.');
      }
    });
  }

  // Video Modal Close
  const closeBtn = document.getElementById('close-video-modal-btn');
  const modalBackdrop = document.getElementById('video-modal');
  if (closeBtn) closeBtn.addEventListener('click', closeVideoModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeVideoModal();
    });
  }

  // Teacher Admin Modal
  const teacherBtn = document.getElementById('teacher-admin-btn');
  const adminModal = document.getElementById('teacher-admin-modal');
  const closeAdminBtn = document.getElementById('close-admin-modal-btn');

  if (teacherBtn && adminModal) {
    teacherBtn.addEventListener('click', () => {
      const pin = prompt('Osman Hoca Yönetim Paneli Giriş Şifresi: (Demo şifresi: 11)');
      if (pin === '11' || pin === 'osman' || pin === '11hopem') {
        adminModal.classList.remove('hidden');
        adminModal.classList.add('flex');
        renderAdminQuestionsList();
      } else if (pin !== null) {
        alert('Hatalı şifre girdiniz.');
      }
    });
  }

  if (closeAdminBtn && adminModal) {
    closeAdminBtn.addEventListener('click', () => {
      adminModal.classList.add('hidden');
      adminModal.classList.remove('flex');
    });
  }

  // Admin New Stream Form
  const newStreamForm = document.getElementById('admin-stream-form');
  if (newStreamForm) {
    newStreamForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const titleInput = document.getElementById('admin-stream-title');
      const urlInput = document.getElementById('admin-stream-url');
      const topicInput = document.getElementById('admin-stream-topic');

      try {
        const newEntry = createBroadcastEntry({
          title: titleInput.value,
          youtubeUrl: urlInput.value,
          topic: topicInput.value,
          scheduledTime: new Date().toISOString()
        });
        newEntry.isLiveNow = true;
        state.setStream(newEntry);
        renderHeaderStatus();
        renderLiveStreamSection();
        alert('Canlı yayın başarıyla güncellendi ve sitede yayına alındı!');
        if (adminModal) adminModal.classList.add('hidden');
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // Admin New Video Form
  const newVideoForm = document.getElementById('admin-video-form');
  if (newVideoForm) {
    newVideoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('admin-video-title').value;
      const url = document.getElementById('admin-video-url').value;
      const topicSelect = document.getElementById('admin-video-topic');
      const examSelect = document.getElementById('admin-video-exam');
      const questionCount = parseInt(document.getElementById('admin-video-count').value, 10) || 10;

      const ytId = extractYouTubeId(url);
      if (!ytId) {
        alert('Geçerli bir YouTube linki veya Video ID giriniz.');
        return;
      }

      state.addVideo({
        id: `vid_${Date.now()}`,
        title,
        youtubeId: ytId,
        topicId: topicSelect.value,
        topicName: topicSelect.options[topicSelect.selectedIndex].text,
        examCategory: examSelect.value,
        duration: '35:00',
        questionCount,
        pdfUrl: '#pdf-yeni',
        publishedDate: new Date().toISOString().split('T')[0],
        description: `${title} - Osman Savaş Akademi detaylı soru çözüm kaydı.`
      });

      renderVideoCatalog();
      alert('Yeni soru çözüm videosu kütüphaneye eklendi!');
      newVideoForm.reset();
    });
  }

  // Search input
  const searchInput = document.getElementById('video-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderVideoCatalog();
    });
  }

  // Exam tabs
  document.querySelectorAll('.exam-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.exam-tab-btn').forEach(b => {
        b.classList.remove('bg-indigo-600', 'text-white');
        b.classList.add('text-slate-600', 'dark:text-slate-400');
      });
      btn.classList.add('bg-indigo-600', 'text-white');
      btn.classList.remove('text-slate-600', 'dark:text-slate-400');
      state.selectedExam = btn.getAttribute('data-exam');
      renderVideoCatalog();
    });
  });
}

function renderAdminQuestionsList() {
  const container = document.getElementById('admin-questions-list');
  if (!container) return;

  container.innerHTML = state.liveQuestions.map(q => `
    <div class="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
      <div>
        <span class="font-bold text-xs text-slate-800 dark:text-white">${q.studentName}:</span>
        <p class="text-xs text-slate-600 dark:text-slate-300 mt-0.5">${q.questionText}</p>
      </div>
      <button class="toggle-q-answered text-xs font-semibold px-2.5 py-1.5 rounded-lg border ${q.isAnsweredByTeacher ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-slate-200 text-slate-700'}" data-id="${q.id}">
        ${q.isAnsweredByTeacher ? '✓ Yanıtlandı' : 'Yanıtla'}
      </button>
    </div>
  `).join('');

  container.querySelectorAll('.toggle-q-answered').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.getAttribute('data-id');
      state.toggleAnswered(id);
      renderAdminQuestionsList();
      renderLiveQuestions();
    });
  });
}

// 9. Countdown Timer for Live Stream
function startCountdownTimer() {
  const timerEl = document.getElementById('stream-countdown');
  if (!timerEl) return;

  setInterval(() => {
    if (state.stream && state.stream.scheduledTime) {
      const status = getBroadcastStatus(state.stream.scheduledTime);
      timerEl.textContent = status.formatted;
    }
  }, 1000);
}
