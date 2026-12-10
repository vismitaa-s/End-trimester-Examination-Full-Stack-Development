// Cloud deployment configuration: replace with your deployed Render API and Vercel frontend URLs
const DEPLOYED_API_URL = 'https://threadly-api.onrender.com/api';
const DEPLOYED_APP_URL = 'https://threadly-client.vercel.app';

// When served directly by Express at https://<render-service>.onrender.com/feedback, use same-origin /api
const API_BASE = window.location.hostname.endsWith('.onrender.com')
  ? `${window.location.origin}/api`
  : DEPLOYED_API_URL;

const brandAppLink = document.getElementById('brand-app-link');
const openAppLink = document.getElementById('open-app-link');
if (brandAppLink) brandAppLink.href = DEPLOYED_APP_URL;
if (openAppLink) openAppLink.href = DEPLOYED_APP_URL;

const form = document.getElementById('feedback-form');
const nameInput = document.getElementById('fb-name');
const emailInput = document.getElementById('fb-email');
const categorySelect = document.getElementById('fb-category');
const messageInput = document.getElementById('fb-message');
const submitBtn = document.getElementById('submit-btn');
const statusBox = document.getElementById('form-status');
const feedbackList = document.getElementById('feedback-list');
const feedbackCount = document.getElementById('feedback-count');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldError(fieldId, msg) {
  const el = document.getElementById(`err-${fieldId}`);
  if (!el) return;
  if (msg) {
    el.textContent = msg;
    el.classList.remove('hidden');
  } else {
    el.textContent = '';
    el.classList.add('hidden');
  }
}

function validateField(fieldName) {
  const val =
    fieldName === 'name'
      ? nameInput.value.trim()
      : fieldName === 'email'
      ? emailInput.value.trim()
      : fieldName === 'message'
      ? messageInput.value.trim()
      : categorySelect.value;

  if (fieldName === 'name') {
    if (!val) {
      setFieldError('name', 'Name is required.');
      return false;
    }
    if (val.length < 2) {
      setFieldError('name', 'Name must be at least 2 characters.');
      return false;
    }
    setFieldError('name', '');
    return true;
  }

  if (fieldName === 'email') {
    if (!val) {
      setFieldError('email', 'Email address is required.');
      return false;
    }
    if (!EMAIL_REGEX.test(val)) {
      setFieldError('email', 'Please enter a valid email address.');
      return false;
    }
    setFieldError('email', '');
    return true;
  }

  if (fieldName === 'message') {
    if (!val) {
      setFieldError('message', 'Feedback message is required.');
      return false;
    }
    if (val.length < 10) {
      setFieldError('message', 'Please write at least 10 characters.');
      return false;
    }
    setFieldError('message', '');
    return true;
  }

  return true;
}

function showStatus(text, isError = false) {
  statusBox.textContent = text;
  statusBox.classList.remove('hidden', 'bg-burgundy', 'text-creme', 'bg-dusty', 'text-ink');
  if (isError) {
    statusBox.classList.add('bg-burgundy', 'text-creme');
  } else {
    statusBox.classList.add('bg-dusty', 'text-ink');
  }
}

function escapeText(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.textContent;
}

function renderFeedbackCards(items) {
  feedbackList.innerHTML = '';
  feedbackCount.textContent = `${items.length} ${items.length === 1 ? 'note' : 'notes'}`;

  if (items.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'bg-sand/60 border border-sand rounded-2xl p-6 text-sm text-ink/80';
    empty.textContent = 'No feedback submitted yet. Be the first to share a note!';
    feedbackList.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'bg-sand/75 border border-sand rounded-2xl p-5 shadow-sm space-y-2';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between gap-2';

    const author = document.createElement('span');
    author.className = 'text-sm font-semibold text-burgundy';
    author.textContent = escapeText(item.name);

    const badge = document.createElement('span');
    badge.className =
      'px-2.5 py-0.5 rounded-full bg-dusty text-ink text-[11px] font-semibold uppercase tracking-wider';
    badge.textContent = escapeText(item.category || 'general');

    header.appendChild(author);
    header.appendChild(badge);

    const body = document.createElement('p');
    body.className = 'text-sm text-ink/90 leading-relaxed';
    body.textContent = escapeText(item.message);

    const timeEl = document.createElement('time');
    timeEl.className = 'block text-xs text-ink/70';
    if (item.createdAt) {
      timeEl.dateTime = item.createdAt;
      timeEl.textContent = new Date(item.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }

    card.appendChild(header);
    card.appendChild(body);
    card.appendChild(timeEl);
    feedbackList.appendChild(card);
  });
}

async function loadRecentFeedback() {
  try {
    const res = await fetch(`${API_BASE}/feedback`);
    const payload = await res.json();
    if (!res.ok || !payload.success) {
      throw new Error(payload.message || 'Failed to load feedback');
    }
    renderFeedbackCards(payload.data || []);
  } catch (err) {
    feedbackCount.textContent = 'Unavailable';
    feedbackList.innerHTML = '';
    const errCard = document.createElement('p');
    errCard.className = 'bg-sand border border-burgundy/40 rounded-2xl p-4 text-sm text-burgundy';
    errCard.textContent = `Could not fetch recent feedback: ${err.message}`;
    feedbackList.appendChild(errCard);
  }
}

// Real-time input validation listeners
nameInput.addEventListener('input', () => validateField('name'));
emailInput.addEventListener('input', () => validateField('email'));
messageInput.addEventListener('input', () => validateField('message'));

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const validName = validateField('name');
  const validEmail = validateField('email');
  const validMessage = validateField('message');
  if (!validName || !validEmail || !validMessage) {
    showStatus('Please correct the highlighted fields before submitting.', true);
    return;
  }

  const payload = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    category: categorySelect.value,
    message: messageInput.value.trim(),
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  statusBox.classList.add('hidden');

  try {
    const res = await fetch(`${API_BASE}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      if (Array.isArray(data.errors)) {
        data.errors.forEach((e) => setFieldError(e.field, e.message));
      }
      throw new Error(data.message || 'Failed to submit feedback.');
    }

    form.reset();
    showStatus(data.message || 'Feedback submitted! Thank you for sharing.');
    await loadRecentFeedback();
  } catch (err) {
    showStatus(err.message || 'Unable to send feedback right now.', true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Feedback';
  }
});

// Load initial feedback cards on page open
loadRecentFeedback();
