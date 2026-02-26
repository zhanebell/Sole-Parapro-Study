/* app.js — ParaPro Study Site */

(function () {
  'use strict';

  // Track answered state: { qId: { chosen, correct } }
  const state = {};

  // Correct answers map (data-answer on each reveal-box)
  const correctAnswers = {};

  // ─── Init ───────────────────────────────────────────────────────────────
  function init() {
    // Build correct-answer lookup from DOM
    document.querySelectorAll('.reveal-box').forEach(box => {
      const card = box.closest('.q-card');
      if (card) correctAnswers[card.id] = box.dataset.answer;
    });

    // Attach click handlers to all option buttons
    document.querySelectorAll('.opt').forEach(btn => {
      btn.addEventListener('click', handleAnswer);
    });

    updateScoreDisplay();
  }

  // ─── Handle Answer Click ─────────────────────────────────────────────────
  function handleAnswer(e) {
    const btn   = e.currentTarget;
    const qId   = btn.dataset.q;
    const val   = btn.dataset.val;
    const card  = document.getElementById(qId);
    const box   = card.querySelector('.reveal-box');
    const correct = correctAnswers[qId];

    // Already answered — don't allow re-answering
    if (state[qId]) return;

    const isCorrect = val === correct;
    state[qId] = { chosen: val, correct: isCorrect };

    // Highlight chosen button
    btn.classList.add(isCorrect ? 'correct' : 'wrong');

    // If wrong, also highlight the correct button
    if (!isCorrect) {
      const correctBtn = card.querySelector(`.opt[data-val="${correct}"]`);
      if (correctBtn) correctBtn.classList.add('correct');
    }

    // Disable all options for this question
    card.querySelectorAll('.opt').forEach(b => (b.disabled = true));

    // Show card border color
    card.classList.add(isCorrect ? 'answered-correct' : 'answered-wrong');

    // Reveal explanation
    box.classList.add('visible');

    // Smooth scroll to explanation
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    updateScoreDisplay();
    checkFinished();
  }

  // ─── Score Display ───────────────────────────────────────────────────────
  function updateScoreDisplay() {
    const el = document.getElementById('score-display');
    if (!el) return;

    const answered = Object.keys(state).length;
    const correct  = Object.values(state).filter(v => v.correct).length;
    const total    = document.querySelectorAll('.q-card').length;

    el.textContent = answered === 0
      ? `Score: 0 / ${total} answered`
      : `Score: ${correct} correct · ${answered} / ${total} answered`;
  }

  // ─── Check if All Questions Answered ─────────────────────────────────────
  function checkFinished() {
    const total    = document.querySelectorAll('.q-card').length;
    const answered = Object.keys(state).length;
    if (answered < total) return;

    const correct = Object.values(state).filter(v => v.correct).length;
    const pct     = Math.round((correct / total) * 100);

    const banner = document.getElementById('final-score');
    const text   = document.getElementById('final-score-text');
    if (!banner || !text) return;

    let grade = '';
    if (pct >= 90) grade = '🏆 Excellent!';
    else if (pct >= 75) grade = '👍 Good job!';
    else if (pct >= 60) grade = '📚 Keep studying!';
    else grade = '💪 Keep practicing — you\'ve got this!';

    text.textContent = `You scored ${correct} out of ${total} (${pct}%). ${grade}`;
    banner.style.display = 'block';
    banner.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ─── Reveal All (global button) ──────────────────────────────────────────
  window.revealAll = function () {
    document.querySelectorAll('.q-card').forEach(card => {
      const qId  = card.id;
      const box  = card.querySelector('.reveal-box');
      const correct = correctAnswers[qId];

      // Only reveal unanswered questions
      if (!state[qId]) {
        state[qId] = { chosen: null, correct: false };

        // Highlight correct answer button
        const correctBtn = card.querySelector(`.opt[data-val="${correct}"]`);
        if (correctBtn) correctBtn.classList.add('correct');

        // Disable all options
        card.querySelectorAll('.opt').forEach(b => (b.disabled = true));

        card.classList.add('answered-wrong');
      }

      box.classList.add('visible');
    });

    updateScoreDisplay();
    checkFinished();
  };

  // ─── Reset Exam ───────────────────────────────────────────────────────────
  window.resetExam = function () {
    // Clear state
    Object.keys(state).forEach(k => delete state[k]);

    // Reset all cards
    document.querySelectorAll('.q-card').forEach(card => {
      card.classList.remove('answered-correct', 'answered-wrong');
      card.querySelectorAll('.opt').forEach(btn => {
        btn.classList.remove('correct', 'wrong');
        btn.disabled = false;
      });
      const box = card.querySelector('.reveal-box');
      if (box) box.classList.remove('visible');
    });

    // Hide final banner
    const banner = document.getElementById('final-score');
    if (banner) banner.style.display = 'none';

    updateScoreDisplay();

    // Scroll to top of exam
    const examTop = document.querySelector('.exam-controls') || document.querySelector('main');
    if (examTop) examTop.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ─── Boot ─────────────────────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
