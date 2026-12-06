// =========================================================================
    // API Service (FastAPI Backend Integration)
// =========================================================================
// 3D visual layer (JavaScript only)
// =========================================================================
function init3DExperience() {
  const hero = document.getElementById('home');
  if (!hero) return;

  const style = document.createElement('style');
  style.textContent = `
    :root { color-scheme: dark; }
    body { background: radial-gradient(circle at 12% -8%, #3a111b 0, transparent 32%), radial-gradient(circle at 95% 6%, #3f2019 0, transparent 30%), #0a090c !important; color: #fff5f4 !important; }
    #app-header { background: rgba(18, 12, 15, .78) !important; border-color: rgba(255, 145, 151, .2) !important; backdrop-filter: blur(18px); }
    #home { isolation: isolate; overflow: hidden; perspective: 1200px; background: radial-gradient(circle at 76% 48%, rgba(255, 120, 128, .14), transparent 22%), radial-gradient(circle at 78% 25%, rgba(231, 71, 97, .26), transparent 33%), linear-gradient(135deg, rgba(16, 11, 16, .99), rgba(33, 16, 22, .98)) !important; }
    .mindtrack-3d-canvas { position: absolute; inset: 0; z-index: 0; width: 100%; height: 100%; pointer-events: none; opacity: .9; }
    .mindtrack-orb { position: absolute; z-index: 0; width: 18rem; aspect-ratio: 1; border-radius: 50%; pointer-events: none; filter: blur(2px); opacity: .72; mix-blend-mode: screen; animation: mindtrack-float 12s ease-in-out infinite alternate; }
    .mindtrack-orb-one { top: -8rem; right: 4%; background: radial-gradient(circle at 30% 28%, #ffd0b5, #ef5c70 34%, transparent 69%); }
    .mindtrack-orb-two { bottom: -11rem; left: 24%; width: 22rem; background: radial-gradient(circle at 35% 30%, #ffcf84, #ff6c57 36%, transparent 70%); animation-delay: -5s; }
    @keyframes mindtrack-float { from { transform: translate3d(-20px, -8px, 0) scale(.94); } to { transform: translate3d(34px, 26px, 90px) scale(1.1); } }
    @media (prefers-reduced-motion: reduce) { .mindtrack-orb { animation: none; } }
    #home > :not(.mindtrack-3d-canvas) { position: relative; z-index: 1; }
    #home .mindtrack-orb { position: absolute; z-index: 0; }
    #home .max-w-6xl { position: relative; z-index: 2; }
    .bg-warm-off-white, .bg-surface-card { background: rgba(24, 18, 20, .78) !important; }
    .card-surface, article.bg-surface-card, #home .bg-warm-off-white { border-color: rgba(255, 196, 192, .18) !important; box-shadow: 0 18px 48px rgba(0, 0, 0, .25), inset 0 1px rgba(255, 255, 255, .06) !important; backdrop-filter: blur(16px); }
    .text-dark-charcoal, .text-on-surface-card, .text-on-soft-lavender { color: #f7f4ff !important; }
    .text-text-muted { color: #c9b9ba !important; }
    .border-border-subtle { border-color: rgba(255, 204, 202, .16) !important; }
    .bg-primary-tint, .bg-soft-lavender { background: rgba(239, 82, 104, .16) !important; }
    .text-muted-teal { color: #ff9ba5 !important; }
    .text-success { color: #80e3b2 !important; }
    .bg-muted-teal { background: linear-gradient(120deg, #d9445b, #ff765f) !important; box-shadow: 0 10px 26px rgba(217, 68, 91, .3); }
    .bg-muted-teal:hover { background: linear-gradient(120deg, #ec5265, #ff9572) !important; }
    input, select { background: rgba(10, 8, 11, .72) !important; color: #fff5f4 !important; border-color: rgba(255, 204, 202, .25) !important; }
    option { background: #1b1014; color: #fff5f4; }
    .mindtrack-tilt { transform-style: preserve-3d; will-change: transform; transition: transform 180ms ease-out, box-shadow 180ms ease-out; }
    .mindtrack-tilt:hover { box-shadow: 0 26px 55px rgba(217, 68, 91, .22), 0 0 35px rgba(255, 149, 114, .12) !important; }
  `;
  document.head.appendChild(style);

  const canvas = document.createElement('canvas');
  canvas.className = 'mindtrack-3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  ['mindtrack-orb-one', 'mindtrack-orb-two'].forEach((variant) => {
    const orb = document.createElement('div');
    orb.className = `mindtrack-orb ${variant}`;
    orb.setAttribute('aria-hidden', 'true');
    hero.prepend(orb);
  });
  const context = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function isInsideBrain(x, y) {
    const leftLobe = ((x + 0.32) / 0.65) ** 2 + ((y + 0.08) / 0.72) ** 2 < 1;
    const rightLobe = ((x - 0.32) / 0.65) ** 2 + ((y + 0.08) / 0.72) ** 2 < 1;
    const lowerBrain = (x / 0.52) ** 2 + ((y - 0.43) / 0.43) ** 2 < 1;
    return (leftLobe || rightLobe || lowerBrain) && y > -0.8 && y < 0.8;
  }

  function createBrainPoint() {
    let x;
    let y;
    do {
      x = Math.random() * 2 - 1;
      y = Math.random() * 1.7 - 0.85;
    } while (!isInsideBrain(x, y));
    return { x, y, depth: Math.random(), phase: Math.random() * Math.PI * 2 };
  }

  const particles = Array.from({ length: 150 }, createBrainPoint);
  let width = 0;
  let height = 0;

  function resizeCanvas() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function draw(timestamp = 0) {
    context.clearRect(0, 0, width, height);
    const scale = Math.min(width * 0.2, height * 0.43);
    const centerX = width * 0.76;
    const centerY = height * 0.5;
    const renderedPoints = [];

    for (const particle of particles) {
      const pulse = reduceMotion ? 0 : Math.sin(timestamp * 0.002 + particle.phase) * 3;
      const x = centerX + particle.x * scale + pulse;
      const y = centerY + particle.y * scale + Math.cos(timestamp * 0.0015 + particle.phase) * 2;
      const radius = 1.1 + particle.depth * 2.2;
      const alpha = 0.2 + particle.depth * 0.38;
      renderedPoints.push({ x, y });
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(105, 241, 209, ${alpha})`;
      context.fill();
    }

    for (let index = 0; index < renderedPoints.length; index += 1) {
      const point = renderedPoints[index];
      for (let offset = 1; offset <= 3; offset += 1) {
        const neighbour = renderedPoints[index + offset];
        if (!neighbour) continue;
        const distance = Math.hypot(point.x - neighbour.x, point.y - neighbour.y);
        if (distance > 54) continue;
        context.beginPath();
        context.moveTo(point.x, point.y);
        context.lineTo(neighbour.x, neighbour.y);
        context.strokeStyle = `rgba(139, 92, 246, ${0.12 * (1 - distance / 54)})`;
        context.lineWidth = 0.65;
        context.stroke();
      }
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  resizeCanvas();
  draw();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  document.querySelectorAll('.card-surface, #home .bg-warm-off-white').forEach((card) => {
    card.classList.add('mindtrack-tilt');
    card.addEventListener('pointermove', (event) => {
      const bounds = card.getBoundingClientRect();
      const rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 7;
      const rotateX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -7;
      card.style.transform = `translateZ(12px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

const DEFAULT_API_BASE_URL = window.location.protocol === 'file:'
  || window.location.hostname === 'localhost'
  || window.location.hostname === '127.0.0.1'
  ? 'http://127.0.0.1:8000'
  : 'https://mental-health-score-prediction-tik8.onrender.com';
const API_BASE_URL = (window.MINDTRACK_API_URL || DEFAULT_API_BASE_URL).replace(/\/$/, '');
const MODEL_REFERENCE_AVERAGE_SCORE = 6.22;

    async function predictMentalHealthScore(payload) {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let detail = `Server responded with status ${response.status}`;
        try {
          const errData = await response.json();
          if (errData && errData.detail) {
            detail = typeof errData.detail === 'string'
              ? errData.detail
              : JSON.stringify(errData.detail);
          }
        } catch (_) {
          // Keep default status detail if body is not JSON
        }
        throw new Error(detail);
      }

      const data = await response.json();
      if (typeof data.predicted_mental_health_score !== 'number') {
        throw new Error('Unexpected response format from prediction server.');
      }
      return data;
    }

    // =========================================================================
    // Validation & Form Controller
    // =========================================================================
    document.addEventListener('DOMContentLoaded', () => {
      init3DExperience();
      if (window.lucide) {
        window.lucide.createIcons();
      }

      const form = document.getElementById('mental-health-form');
      const submitBtn = document.getElementById('submit-btn');
      const submitBtnText = document.getElementById('submit-btn-text');
      const submitIcon = document.getElementById('submit-icon');
      const submitSpinner = document.getElementById('submit-spinner');
      const resetTopBtn = document.getElementById('reset-form-top');
      const resetBottomBtn = document.getElementById('reset-form-bottom');
      const apiErrorBanner = document.getElementById('api-error-banner');
      const apiErrorMessage = document.getElementById('api-error-message');
      const dismissApiErrorBtn = document.getElementById('dismiss-api-error');
      const resultSection = document.getElementById('prediction-result-section');
      const scoreValueEl = document.getElementById('predicted-score-value');
      const scorePercentEl = document.getElementById('predicted-score-percent');
      const scoreProgressBar = document.getElementById('score-progressbar');
      const scoreProgressFill = document.getElementById('score-progress-fill');
      const anotherAssessmentBtn = document.getElementById('another-assessment-btn');
      const scoreComparison = document.getElementById('score-comparison');
      const guidanceSection = document.getElementById('low-score-guidance');
      const wellnessTips = document.getElementById('wellness-tips');
      const providerSearchForm = document.getElementById('provider-search-form');
      const providerLocation = document.getElementById('provider-location');
      const providerMapContainer = document.getElementById('provider-map-container');
      const providerMap = document.getElementById('provider-map');
      const providerMapLink = document.getElementById('provider-map-link');

      let isSubmitting = false;

      const fieldIds = [
        'age',
        'gender',
        'country',
        'academic_level',
        'most_used_platform',
        'purpose_of_use',
        'avg_daily_usage_hours',
        'daily_unlocks',
        'study_hours',
        'physical_activity_hours',
        'sleep_hours_per_night',
        'stress_level',
      ];

      function setFieldError(fieldId, message) {
        const input = document.getElementById(fieldId);
        const errorEl = document.getElementById(`error-${fieldId}`);
        if (!input || !errorEl) return;

        if (message) {
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', `error-${fieldId}`);
          input.classList.add('border-error');
          input.classList.remove('border-border-subtle');
          errorEl.textContent = message;
          errorEl.classList.remove('hidden');
        } else {
          input.removeAttribute('aria-invalid');
          input.removeAttribute('aria-describedby');
          input.classList.remove('border-error');
          input.classList.add('border-border-subtle');
          errorEl.textContent = '';
          errorEl.classList.add('hidden');
        }
      }

      function validateField(fieldId) {
        const input = document.getElementById(fieldId);
        const raw = input.value.trim();

        if (!raw) {
          setFieldError(fieldId, 'This field is required.');
          return false;
        }

        if (fieldId === 'age') {
          const val = Number(raw);
          if (!Number.isInteger(val) || val < 10 || val > 100) {
            setFieldError(fieldId, 'Age must be a whole number between 10 and 100.');
            return false;
          }
        }

        if (['avg_daily_usage_hours', 'study_hours', 'physical_activity_hours', 'sleep_hours_per_night'].includes(fieldId)) {
          const val = Number(raw);
          if (Number.isNaN(val) || val < 0 || val > 24) {
            setFieldError(fieldId, 'Please enter a number between 0 and 24.');
            return false;
          }
        }

        if (fieldId === 'daily_unlocks') {
          const val = Number(raw);
          if (!Number.isInteger(val) || val < 0) {
            setFieldError(fieldId, 'Daily unlocks must be a whole number (0 or more).');
            return false;
          }
        }

        setFieldError(fieldId, '');
        return true;
      }

      function validateAll() {
        let allValid = true;
        let firstInvalidEl = null;

        for (const id of fieldIds) {
          const valid = validateField(id);
          if (!valid) {
            allValid = false;
            if (!firstInvalidEl) {
              firstInvalidEl = document.getElementById(id);
            }
          }
        }

        if (firstInvalidEl) {
          firstInvalidEl.focus();
        }
        return allValid;
      }

      fieldIds.forEach((id) => {
        const el = document.getElementById(id);
        el.addEventListener('blur', () => validateField(id));
        el.addEventListener('input', () => {
          if (el.getAttribute('aria-invalid') === 'true') {
            validateField(id);
          }
        });
      });

      function setLoadingState(loading) {
        isSubmitting = loading;
        submitBtn.disabled = loading;
        resetTopBtn.disabled = loading;
        resetBottomBtn.disabled = loading;

        if (loading) {
          submitBtnText.textContent = 'Predicting Score...';
          submitIcon.classList.add('hidden');
          submitSpinner.classList.remove('hidden');
        } else {
          submitBtnText.textContent = 'Predict Mental Health Score';
          submitIcon.classList.remove('hidden');
          submitSpinner.classList.add('hidden');
        }
      }

      function showApiError(message) {
        apiErrorMessage.textContent = message;
        apiErrorBanner.classList.remove('hidden');
        apiErrorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      function hideApiError() {
        apiErrorBanner.classList.add('hidden');
      }

      function buildWellnessTips(answers) {
        const tips = [];

        if (answers.sleep_hours_per_night < (answers.age < 18 ? 8 : 7)) {
          tips.push('Try a steady wind-down routine and a regular bedtime that gives you enough time to rest.');
        }
        if (answers.physical_activity_hours < 0.5) {
          tips.push('If it feels manageable, add a short walk, stretch, or movement break to your day.');
        }
        if (['High', 'Very High'].includes(answers.stress_level)) {
          tips.push('Break one stressful task into a small next step, and consider talking it through with someone you trust.');
        }
        if (answers.avg_daily_usage_hours > 6) {
          tips.push('Try one screen-free break or mute non-essential notifications during a focused activity.');
        }
        if (tips.length === 0) {
          tips.push('Check in with someone you trust about how you have been feeling, and choose one small routine change that feels achievable.');
        }

        return tips.slice(0, 3);
      }

      function renderPredictionResult(score, referenceAverage, answers) {
        const clamped = Math.max(0, Math.min(10, score));
        const pct = Math.round((clamped / 10) * 100);

        scoreValueEl.textContent = score.toFixed(2);
        scorePercentEl.textContent = `${score.toFixed(2)} / 10`;
        scoreProgressBar.setAttribute('aria-valuenow', String(clamped));
        scoreProgressFill.style.width = `${pct}%`;
        guidanceSection.classList.add('hidden');
        wellnessTips.replaceChildren();
        providerSearchForm.reset();
        providerLocation.setCustomValidity('');
        providerMapContainer.classList.add('hidden');
        providerMap.removeAttribute('src');
        providerMapLink.classList.add('hidden');
        providerMapLink.removeAttribute('href');

        if (score < referenceAverage) {
          scoreComparison.textContent = `This estimate is below the model reference average of ${referenceAverage.toFixed(2)} / 10. That comparison is not a diagnosis or a measure of your worth.`;
          buildWellnessTips(answers).forEach((tip) => {
            const item = document.createElement('li');
            item.textContent = tip;
            wellnessTips.appendChild(item);
          });
          guidanceSection.classList.remove('hidden');
        } else {
          scoreComparison.textContent = `This estimate is at or above the model reference average of ${referenceAverage.toFixed(2)} / 10. A higher score does not mean you cannot benefit from support.`;
        }

        resultSection.classList.remove('hidden');
        resultSection.classList.add('flex');
        anotherAssessmentBtn.focus();
      }

      function resetAssessmentForm() {
        form.reset();
        fieldIds.forEach((id) => setFieldError(id, ''));
        hideApiError();
        resultSection.classList.add('hidden');
        resultSection.classList.remove('flex');
        providerSearchForm.reset();
        providerLocation.setCustomValidity('');
        providerMapContainer.classList.add('hidden');
        providerMap.removeAttribute('src');
        providerMapLink.classList.add('hidden');
        providerMapLink.removeAttribute('href');
      }

      resetTopBtn.addEventListener('click', resetAssessmentForm);
      resetBottomBtn.addEventListener('click', resetAssessmentForm);
      dismissApiErrorBtn.addEventListener('click', hideApiError);

      anotherAssessmentBtn.addEventListener('click', () => {
        resetAssessmentForm();
        document.getElementById('age').focus();
      });

      resultSection.addEventListener('click', (event) => {
        if (event.target === resultSection) resetAssessmentForm();
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !resultSection.classList.contains('hidden')) {
          resetAssessmentForm();
        }
      });

      providerSearchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const location = providerLocation.value.trim();
        if (location.length < 2) {
          providerLocation.setCustomValidity('Enter a city or postal code to search.');
          providerLocation.reportValidity();
          return;
        }
        providerLocation.setCustomValidity('');

        const query = `psychiatrist near ${location}`;
        const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
        const searchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
        providerMap.src = mapUrl;
        providerMapContainer.classList.remove('hidden');
        providerMapLink.href = searchUrl;
        providerMapLink.classList.remove('hidden');
      });

      providerLocation.addEventListener('input', () => providerLocation.setCustomValidity(''));

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (isSubmitting) return;

        hideApiError();
        if (!validateAll()) return;

        const payload = {
          age: parseInt(document.getElementById('age').value.trim(), 10),
          gender: document.getElementById('gender').value,
          country: document.getElementById('country').value.trim(),
          academic_level: document.getElementById('academic_level').value,
          most_used_platform: document.getElementById('most_used_platform').value,
          purpose_of_use: document.getElementById('purpose_of_use').value,
          avg_daily_usage_hours: parseFloat(document.getElementById('avg_daily_usage_hours').value.trim()),
          daily_unlocks: parseInt(document.getElementById('daily_unlocks').value.trim(), 10),
          study_hours: parseFloat(document.getElementById('study_hours').value.trim()),
          physical_activity_hours: parseFloat(document.getElementById('physical_activity_hours').value.trim()),
          sleep_hours_per_night: parseFloat(document.getElementById('sleep_hours_per_night').value.trim()),
          stress_level: document.getElementById('stress_level').value,
        };

        setLoadingState(true);
        try {
          const data = await predictMentalHealthScore(payload);
          const referenceAverage = Number.isFinite(data.reference_average_score)
            ? data.reference_average_score
            : MODEL_REFERENCE_AVERAGE_SCORE;
          renderPredictionResult(data.predicted_mental_health_score, referenceAverage, payload);
        } catch (err) {
          const isNetworkError = err instanceof TypeError;
          const friendlyMsg = isNetworkError
            ? `Could not connect to the prediction service at ${API_BASE_URL || window.location.origin}. Check that the backend is running and try again.`
            : `Prediction request failed: ${err.message}`;
          showApiError(friendlyMsg);
        } finally {
          setLoadingState(false);
        }
      });
    });
