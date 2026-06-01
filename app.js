/* =============================================
   LAVAGEM DE DINHEIRO — SISTEMA FINANCEIRO
   app.js — Interactive Logic
   ============================================= */

'use strict';

// ── State ──────────────────────────────────────
const state = {
  parceiro: false,
  ultimoCalculo: null,
  historico: [],
};

// ── DOM Refs ────────────────────────────────────
const valorInput       = document.getElementById('valor-input');
const btnCalcular      = document.getElementById('btn-calcular');
const toggleTrack      = document.getElementById('toggle-track');
const toggleThumb      = document.getElementById('toggle-thumb');
const toggleParceiroRow = document.getElementById('toggle-parceiro');
const activeBadge      = document.getElementById('active-badge');
const badgeText        = document.getElementById('badge-text');

const resultadoEmpty   = document.getElementById('resultado-empty');
const resultadoContent = document.getElementById('resultado-content');
const resRecebido      = document.getElementById('res-recebido');
const resEnviado       = document.getElementById('res-enviado');
const resRestante      = document.getElementById('res-restante');
const resMaquina       = document.getElementById('res-maquina');
const resDivisao       = document.getElementById('res-divisao');
const resMembro        = document.getElementById('res-membro');
const resFaccao        = document.getElementById('res-faccao');

const footerTotal      = document.getElementById('footer-total');
const footerUltimo     = document.getElementById('footer-ultimo');
const parceiroBadge    = document.getElementById('parceiro-badge');
const toggleTrackFooter = document.getElementById('toggle-track-footer');
const toggleThumbFooter = document.getElementById('toggle-thumb-footer');
const toggleWrapFooter  = document.getElementById('toggle-parceria-footer');
const footerToggleLabel = document.getElementById('footer-toggle-label');
const btnClear         = document.getElementById('btn-clear');
const historicoList    = document.getElementById('historico-list');
const btnLimparHist    = document.getElementById('btn-limpar-hist');

const ruleNP           = document.getElementById('rule-np');
const ruleP            = document.getElementById('rule-p');

// ── Helpers ────────────────────────────────────
function parseValor(str) {
  // Remove tudo que não é dígito ou ponto/vírgula
  const clean = str.replace(/[^\d]/g, '');
  return parseInt(clean, 10) || 0;
}

function formatDisplay(val) {
  if (isNaN(val) || val === 0) return 'R$ 0';
  return 'R$ ' + val.toLocaleString('pt-BR');
}

function formatShort(val) {
  if (val >= 1000000) return 'R$ ' + (val / 1000000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + 'M';
  if (val >= 1000)    return 'R$ ' + (val / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'K';
  return 'R$ ' + val.toLocaleString('pt-BR');
}

// Format input visually while typing
function formatInputDisplay(val) {
  if (!val) return '';
  return val.toLocaleString('pt-BR');
}

// ── Toggle Logic ───────────────────────────────
function setToggleState(isParceiro, silent = false) {
  state.parceiro = isParceiro;

  // Card toggle
  toggleTrack.classList.toggle('active', isParceiro);
  // Footer toggle
  toggleTrackFooter.classList.toggle('active', isParceiro);
  toggleWrapFooter.classList.toggle('active', isParceiro);

  // Active badge
  if (isParceiro) {
    activeBadge.classList.add('is-parceiro');
    badgeText.textContent = '✦ CLIENTE PARCEIRO — 65%';
    footerToggleLabel.textContent = 'PARCEIRO';
    parceiroBadge.style.display = 'inline-block';
  } else {
    activeBadge.classList.remove('is-parceiro');
    badgeText.textContent = '⚪ CLIENTE NÃO PARCEIRO — 60%';
    footerToggleLabel.textContent = 'NÃO PARCEIRO';
    parceiroBadge.style.display = 'none';
  }

  // Highlight active rule
  if (isParceiro) {
    ruleP.classList.add('active-rule');
    ruleNP.classList.remove('active-rule');
  } else {
    ruleNP.classList.add('active-rule');
    ruleP.classList.remove('active-rule');
  }
}

function initToggles() {
  // Main card toggle row click
  toggleParceiroRow.addEventListener('click', () => {
    setToggleState(!state.parceiro);
    // Auto-recalculate if there's a value entered
    const raw = valorInput.value.replace(/\D/g, '');
    if (parseInt(raw, 10) > 0) calcular();
  });

  // Footer toggle click
  toggleWrapFooter.addEventListener('click', () => {
    setToggleState(!state.parceiro);
    const raw = valorInput.value.replace(/\D/g, '');
    if (parseInt(raw, 10) > 0) calcular();
  });

  // Init state
  setToggleState(false);
}

// ── Input Formatting ───────────────────────────
function initInput() {
  valorInput.addEventListener('input', (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    const num = parseInt(raw, 10) || 0;
    // Reformat while typing
    e.target.value = num > 0 ? num.toLocaleString('pt-BR') : '';
    // Update cursor hint
    if (num > 0) {
      e.target.style.color = 'var(--text-primary)';
    }
  });

  valorInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      calcular();
    }
  });
}

// ── Calcular ───────────────────────────────────
function calcular() {
  const rawStr = valorInput.value.replace(/\D/g, '');
  const valor = parseInt(rawStr, 10) || 0;

  if (valor <= 0) {
    valorInput.closest('.input-wrap').style.borderColor = 'var(--accent-red)';
    valorInput.closest('.input-wrap').style.boxShadow = '0 0 12px rgba(255,61,107,0.3)';
    setTimeout(() => {
      valorInput.closest('.input-wrap').style.borderColor = '';
      valorInput.closest('.input-wrap').style.boxShadow = '';
    }, 1200);
    valorInput.focus();
    return;
  }

  // Core calc — backend unchanged
  const pct        = state.parceiro ? 0.65 : 0.60;
  const enviado    = Math.round(valor * pct);
  const restante   = valor - enviado;
  const maquina    = Math.round(restante * 0.20);
  const divisao    = restante - maquina;
  const membro     = Math.round(divisao * 0.30);
  const faccao     = divisao - membro;

  // Show result card
  resultadoEmpty.style.display = 'none';
  resultadoContent.classList.remove('hidden');

  // Fill fields
  resRecebido.textContent = formatDisplay(valor);
  resEnviado.textContent  = formatDisplay(enviado);
  resRestante.textContent = formatDisplay(restante);
  resMaquina.textContent  = '- ' + formatDisplay(maquina);
  resDivisao.textContent  = formatDisplay(divisao);
  resMembro.textContent   = formatDisplay(membro);
  resFaccao.textContent   = formatDisplay(faccao);

  // Footer
  const prevText = footerTotal.textContent;
  const newText  = formatDisplay(enviado);
  if (prevText !== newText) {
    footerTotal.textContent = newText;
    footerTotal.classList.remove('pop');
    void footerTotal.offsetWidth;
    footerTotal.classList.add('pop');
  }

  footerUltimo.textContent = formatShort(valor) + ' → ' + formatShort(enviado);

  // Animate main value
  resEnviado.classList.remove('pop');
  void resLimpo.offsetWidth;
  resLimpo.classList.add('pop');

  // Save to historico
  const entry = {
    valor,
    limpo: enviado,
    parceiro: state.parceiro,
    ts: new Date(),
  };

  state.historico.unshift(entry);
  if (state.historico.length > 10) state.historico.pop();
  renderHistorico();

  state.ultimoCalculo = entry;
}

// ── Histórico ──────────────────────────────────
function renderHistorico() {
  if (state.historico.length === 0) {
    historicoList.innerHTML = '<p class="historico-empty">Nenhum cálculo realizado</p>';
    return;
  }

  historicoList.innerHTML = state.historico.map(e => `
    <div class="historico-item">
      <span class="hist-entrada">${formatShort(e.valor)}</span>
      <span class="hist-arrow">→</span>
      <span class="hist-saida">${formatShort(e.limpo)}</span>
      <span class="hist-tipo ${e.parceiro ? 'p' : 'np'}">${e.parceiro ? 'P' : 'NP'}</span>
    </div>
  `).join('');
}

// ── Clear ──────────────────────────────────────
function initClear() {
  btnClear.addEventListener('click', () => {
    valorInput.value = '';
    resultadoEmpty.style.display = '';
    resultadoContent.classList.add('hidden');
    footerTotal.textContent = 'R$ 0';
    footerUltimo.textContent = '—';
    parceiroBadge.style.display = 'none';
    setToggleState(false);
    state.historico = [];
    renderHistorico();
    state.ultimoCalculo = null;
  });

  btnLimparHist.addEventListener('click', () => {
    state.historico = [];
    renderHistorico();
  });
}

// ── Calcular Button ────────────────────────────
function initCalcular() {
  btnCalcular.addEventListener('click', calcular);
}

// ── Particle System ────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx    = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(init = false) {
      this.x   = Math.random() * canvas.width;
      this.y   = init ? Math.random() * canvas.height : -4;
      this.vy  = 0.15 + Math.random() * 0.4;
      this.vx  = (Math.random() - 0.5) * 0.12;
      this.r   = 0.5 + Math.random() * 1.1;
      this.a   = 0.12 + Math.random() * 0.4;
      this.flicker = Math.random() * Math.PI * 2;
    }

    update() {
      this.y += this.vy;
      this.x += this.vx;
      this.flicker += 0.025;
      if (this.y > canvas.height + 10) this.reset();
    }

    draw() {
      const alpha = this.a * (0.7 + 0.3 * Math.sin(this.flicker));
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 75, 255, ${alpha})`;
      ctx.shadowBlur  = 5;
      ctx.shadowColor = 'rgba(200, 75, 255, 0.4)';
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function spawnParticles() {
    const count = Math.floor((canvas.width * canvas.height) / 18000);
    particles = Array.from({ length: Math.min(count, 65) }, () => new Particle());
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }

  resize();
  spawnParticles();
  loop();

  window.addEventListener('resize', () => {
    resize();
    spawnParticles();
  });
}

// ── Boot ───────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initToggles();
  initInput();
  initCalcular();
  initClear();
  renderHistorico();
});
