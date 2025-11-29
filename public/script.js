// script.js - UI + lógica de preenchimento + integração com backend

// abas
const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.panel');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    // trocar visual
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    // mostrar painel correto
    const target = tab.dataset.tab;
    panels.forEach(p => {
      if (p.id === target) {
        p.classList.add('active');
        p.hidden = false;
      } else {
        p.classList.remove('active');
        p.hidden = true;
      }
    });
  });
});

// foco atual (id do input que receberá os números do keypad)
let currentFocusId = null;

// ao clicar em qualquer campo de input, ele se torna foco
document.addEventListener('click', (ev) => {
  const t = ev.target;
  if (t.tagName === 'INPUT' && t.classList.contains('field')) {
    currentFocusId = t.id;
    updateDisplaysForCurrentPanel();
  }
});

// função util para adicionar caractere ao campo focado (ou ao display se vazio)
function appendToFocused(char) {
  if (!currentFocusId) {
    // se nenhum foco, tentar preencher display do painel ativo
    const activePanel = document.querySelector('.panel.active');
    if (!activePanel) return;
    const display = activePanel.querySelector('.display');
    display.value = (display.value || '') + char;
    return;
  }
  const el = document.getElementById(currentFocusId);
  if (!el) return;
  // evitar múltiplos pontos
  if (char === '.' && el.value.includes('.')) return;
  el.value = el.value + char;
  updateDisplaysForCurrentPanel();
}

// backspace
function backspaceFocused() {
  if (!currentFocusId) return;
  const el = document.getElementById(currentFocusId);
  if (!el) return;
  el.value = el.value.slice(0, -1);
  updateDisplaysForCurrentPanel();
}

// clear field
function clearFocused() {
  if (!currentFocusId) return;
  const el = document.getElementById(currentFocusId);
  if (!el) return;
  el.value = '';
  updateDisplaysForCurrentPanel();
}

// update display (show a expressão montada) para cada painel
function updateDisplaysForCurrentPanel() {
  // basica
  const aB = document.getElementById('a-basica');
  const bB = document.getElementById('b-basica');
  const opB = document.getElementById('op-basica');
  const displayBasica = document.getElementById('display-basica');
  if (displayBasica) displayBasica.value = `${aB.value || ''} ${opB.value || ''} ${bB.value || ''}`;

  // primeiro
  const aP = document.getElementById('a-primeiro');
  const xP = document.getElementById('x-primeiro');
  const bP = document.getElementById('b-primeiro');
  const displayPrimeiro = document.getElementById('display-primeiro');
  if (displayPrimeiro) displayPrimeiro.value = `${aP.value || ''} · ${xP.value || ''} + ${bP.value || ''}`;

  // segundo
  const aS = document.getElementById('a-segundo');
  const xS = document.getElementById('x-segundo');
  const bS = document.getElementById('b-segundo');
  const cS = document.getElementById('c-segundo');
  const displaySegundo = document.getElementById('display-segundo');
  if (displaySegundo) displaySegundo.value = `${aS.value || ''} · ${xS.value || ''}² + ${bS.value || ''} · ${xS.value || ''} + ${cS.value || ''}`;
}

// inicializa foco para o primeiro campo de cada painel (para facilitar uso)
function initDefaultFocus() {
  // quando painel ativado, define foco no primeiro input do painel
  document.querySelectorAll('.panel').forEach(panel => {
    panel.addEventListener('click', () => {
      const firstInput = panel.querySelector('.field');
      if (firstInput) {
        currentFocusId = firstInput.id;
        updateDisplaysForCurrentPanel();
      }
    });
  });
}
initDefaultFocus();

// wiring dos botões do keypad
document.querySelectorAll('.keypad').forEach(keypad => {
  keypad.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.btn');
    if (!btn) return;
    const txt = btn.textContent.trim();

    // identificar painel atual pra ações especiais
    const panel = btn.closest('.panel');
    const panelId = panel ? panel.id : null;

    // botões especiais
    if (btn.classList.contains('num')) {
      appendToFocused(txt);
      return;
    }
    if (txt === '⌫') {
      backspaceFocused();
      return;
    }
    if (txt === 'C') {
      // limpar o campo focado; se não tiver foco, limpar todos do painel
      if (currentFocusId) {
        const el = document.getElementById(currentFocusId);
        if (el) el.value = '';
      } else if (panelId) {
        panel.querySelectorAll('.field').forEach(i => i.value = '');
      }
      updateDisplaysForCurrentPanel();
      return;
    }
    if (btn.classList.contains('switch-focus')) {
      const target = btn.dataset.focus;
      if (target) {
        currentFocusId = target;
      }
      updateDisplaysForCurrentPanel();
      return;
    }
    // "=" para cada painel
    if (btn.id === 'equals-basica' || btn.id === 'equals-primeiro' || btn.id === 'equals-segundo') {
      handleEquals(panelId);
      return;
    }
  });
});

// handle equals: envia ao backend
async function handleEquals(panelId) {
  if (!panelId) return;
  let payload = { tipo: panelId };

  if (panelId === 'basica') {
    payload.a = document.getElementById('a-basica').value;
    payload.b = document.getElementById('b-basica').value;
    payload.op = document.getElementById('op-basica').value;
  } else if (panelId === 'primeiro') {
    payload.a = document.getElementById('a-primeiro').value;
    payload.b = document.getElementById('b-primeiro').value;
    payload.x = document.getElementById('x-primeiro').value;
  } else if (panelId === 'segundo') {
    payload.a = document.getElementById('a-segundo').value;
    payload.b = document.getElementById('b-segundo').value;
    payload.c = document.getElementById('c-segundo').value;
    payload.x = document.getElementById('x-segundo').value;
  }

  // chamada ao backend
  try {
    const resp = await fetch('/calcular', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload)
    });
    const json = await resp.json();
    const resEl = document.getElementById(`result-${panelId}`);
    if (json.erro) {
      resEl.textContent = 'Erro: ' + json.erro;
    } else {
      resEl.textContent = json.resultado;
    }
  } catch (err) {
    const resEl = document.getElementById(`result-${panelId}`);
    resEl.textContent = 'Erro na requisição';
    console.error(err);
  }
}

// ao trocar o operador na básica, atualiza display
document.getElementById('op-basica').addEventListener('change', updateDisplaysForCurrentPanel);

// focus inicial: setar para a primeira input do painel basica
currentFocusId = 'a-basica';
updateDisplaysForCurrentPanel();
