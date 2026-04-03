/* ── Load server-provided data ── */
const __initDataEl = document.getElementById('initial-data');
let __INIT = {};
if (__initDataEl) {
  const raw = __initDataEl.getAttribute('data-json') || '';
  try { __INIT = raw ? JSON.parse(raw) : {}; } catch (e) { __INIT = {}; }
}
const FEATURE_NAMES = __INIT.FEATURE_NAMES || [];
const FEAT_STATS = __INIT.FEAT_STATS || {};
const TARGET_NAMES = __INIT.TARGET_NAMES || [];
const CM = __INIT.CM || [];

/* ── Tab switching ── */
document.querySelectorAll('.pill').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + tab).classList.add('active');
  });
});

/* ── Load sample benign values ── */
const BENIGN_SAMPLE    = [13.54, 14.36, 87.46, 566.3];
const MALIGNANT_SAMPLE = [20.57, 17.77, 132.9, 1326.0];

document.getElementById('fillSample').addEventListener('click', () => {
  const vals = Math.random() > .5 ? BENIGN_SAMPLE : MALIGNANT_SAMPLE;
  FEATURE_NAMES.forEach((f, i) => {
    const input = document.querySelector(`input[name="${f}"]`);
    if (input) {
      input.value = vals[i];
      input.parentElement.parentElement.classList.add('highlighted');
      setTimeout(() => input.parentElement.parentElement.classList.remove('highlighted'), 800);
    }
  });
});

/* ── Predict ── */
const form       = document.getElementById('predictForm');
const resultCard = document.getElementById('resultCard');
const idleEl     = resultCard.querySelector('.result-idle');
const outputEl   = resultCard.querySelector('.result-output');
const submitBtn  = document.getElementById('submitBtn');
const resetBtn   = document.getElementById('resetBtn');

form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = {};
  FEATURE_NAMES.forEach(f => {
    const v = document.querySelector(`input[name="${f}"]`).value;
    data[f] = parseFloat(v);
  });

  // Show loading
  submitBtn.querySelector('.btn-label').hidden = true;
  submitBtn.querySelector('.btn-loader').hidden = false;
  submitBtn.disabled = true;

  try {
    const res  = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (json.success) {
      showResult(json);
    } else {
      alert('Prediction error: ' + json.error);
    }
  } catch (err) {
    alert('Network error: ' + err.message);
  } finally {
    submitBtn.querySelector('.btn-label').hidden = false;
    submitBtn.querySelector('.btn-loader').hidden = true;
    submitBtn.disabled = false;
  }
});

function showResult(data) {
  idleEl.hidden  = true;
  outputEl.hidden = false;
  resultCard.style.alignItems = 'flex-start';

  const isBenign = data.label === 1; // 1 = benign in sklearn dataset
  const color    = isBenign ? 'var(--benign)' : 'var(--malignant)';
  const className = isBenign ? 'benign' : 'malignant';

  /* Ring animation */
  const ring = document.getElementById('ringFill');
  const circumference = 326;
  const offset = circumference - (data.confidence / 100) * circumference;
  ring.style.stroke = color;
  setTimeout(() => { ring.style.strokeDashoffset = offset; }, 50);

  /* Verdict label */
  const vlabel = document.getElementById('verdictLabel');
  vlabel.innerHTML = `
    <span class="v-class" style="color:${color}">${data.prediction.toUpperCase()}</span>
    <span class="v-conf">${data.confidence}%</span>
    <span style="font-size:10px;color:var(--muted)">confidence</span>
  `;

  /* Prob bars */
  const probBars = document.getElementById('probBars');
  probBars.innerHTML = '';
  for (const [cls, pct] of Object.entries(data.probabilities)) {
    const isBen = cls.toLowerCase() === 'benign';
    const barClass = isBen ? 'benign' : 'malignant';
    const div = document.createElement('div');
    div.className = 'prob-row';
    div.innerHTML = `
      <div class="prob-meta"><span>${cls}</span><span>${pct}%</span></div>
      <div class="prob-track"><div class="prob-fill ${barClass}" style="width:0%"></div></div>
    `;
    probBars.appendChild(div);
    setTimeout(() => { div.querySelector('.prob-fill').style.width = pct + '%'; }, 100);
  }

  /* Note */
  const note = document.getElementById('verdictNote');
  note.className = 'verdict-note ' + className;
  note.textContent = isBenign
    ? '✓ The sample appears Benign. Benign tumors are non-cancerous and typically not life-threatening. However, always consult a medical professional.'
    : '⚠ The sample appears Malignant. Malignant tumors are cancerous and require immediate medical attention. This is an educational tool — please consult a physician.';
}

resetBtn.addEventListener('click', () => {
  idleEl.hidden   = false;
  outputEl.hidden = true;
  resultCard.style.alignItems = 'center';
  document.getElementById('ringFill').style.strokeDashoffset = '326';
  form.reset();
});
