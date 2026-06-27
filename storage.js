// ══════════════════════════════════════════════════════════
//  GITHUB GIST
// ══════════════════════════════════════════════════════════
function setSyncStatus(type, msg) {
  const dot  = document.getElementById('sync-dot');
  const text = document.getElementById('sync-text');
  dot.className = 'sync-dot';
  if (type === 'ok')   dot.classList.add('ok');
  if (type === 'saving') dot.classList.add('saving');
  if (type === 'error')  dot.classList.add('error');
  text.textContent = msg;
}

async function loadFromGist() {
  if (!cfg.token || !cfg.gistId) return false;
  setSyncStatus('saving', 'Carregando...');
  try {
    const res = await fetch('https://api.github.com/gists/' + cfg.gistId, {
      headers: { 'Authorization': 'Bearer ' + cfg.token, 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
    });
    if (!res.ok) { const e = await res.json().catch(()=>({})); throw new Error(e.message || res.statusText); }
    const data = await res.json();
    const raw = data.files && data.files['rpg-market-data.json'] && data.files['rpg-market-data.json'].content;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state = {
          groups: Array.isArray(parsed.groups)?parsed.groups:[],
          lists: Array.isArray(parsed.lists)?parsed.lists:[],
          items: Array.isArray(parsed.items)?parsed.items:[],
          notes: Array.isArray(parsed.notes)?parsed.notes:[]
        };
        localStorage.setItem('rpg_data', JSON.stringify(state));
      }
    }
    setSyncStatus('ok', 'Sincronizado'); return true;
  } catch(e) {
    setSyncStatus('error', 'Erro ao carregar');
    showToast('Erro ao carregar: ' + e.message, 'error');
    return false;
  }
}

async function forceSyncFromGist() {
  if (!cfg.token || !cfg.gistId) { showToast('Configure token e Gist ID primeiro', 'error'); return; }
  showToast('Buscando dados...', 'info');
  const ok = await loadFromGist();
  if (ok) { render(); showToast('Sincronizado!', 'success'); }
}

let isSaving = false;
let pendingSave = false;

async function saveToGist(retryCount = 0) {
  // Tenta salvar localmente; se exceder a cota do navegador, avisa de forma clara
  // em vez de travar (esse era o "memória insuficiente" reportado)
  try {
    localStorage.setItem('rpg_data', JSON.stringify(state));
  } catch(quotaErr) {
    showToast('⚠️ Armazenamento local cheio! Remova fotos ou itens antigos para liberar espaço.', 'error');
    setSyncStatus('error', 'Armazenamento cheio');
    console.error('localStorage quota exceeded:', quotaErr);
    // Continua tentando salvar no Gist mesmo assim — o Gist é o backup real
  }

  if (!cfg.token) { setSyncStatus('warn', 'Sem token'); return; }
  if (isSaving) { pendingSave = true; return; }
  isSaving = true;

  setSyncStatus('saving', 'Salvando...');
  const snapshot = JSON.stringify(state);
  const payloadSizeKB = new Blob([snapshot]).size / 1024;

  const body = JSON.stringify({
    description: 'RPG Market Tracker Data',
    public: false,
    files: { 'rpg-market-data.json': { content: JSON.stringify(JSON.parse(snapshot), null, 2) } }
  });

  try {
    let res;
    if (cfg.gistId) {
      res = await fetch('https://api.github.com/gists/' + cfg.gistId, {
        method: 'PATCH',
        headers: {
          'Authorization': 'Bearer ' + cfg.token,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28'
        },
        body
      });
    } else {
      res = await fetch('https://api.github.com/gists', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + cfg.token,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28'
        },
        body
      });
      if (res.ok) {
        const data = await res.json();
        cfg.gistId = data.id;
        localStorage.setItem('rpg_gist', cfg.gistId);
        document.getElementById('cfg-gist-id').value = cfg.gistId;
        showToast('Gist criado automaticamente!', 'success');
      }
    }

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      let msg = errBody.message || (res.status + ' ' + res.statusText);

      // Payload muito grande — mensagem clara em vez de erro técnico genérico
      if (res.status === 413 || /too large|payload/i.test(msg)) {
        msg = 'Dados muito grandes (' + payloadSizeKB.toFixed(0) + ' KB). Remova fotos ou itens antigos para liberar espaço.';
        showToast('⚠️ ' + msg, 'error');
        setSyncStatus('error', 'Dados grandes demais');
        return; // não tenta de novo, retry não vai resolver isso
      }

      // 409 = conflito de edição simultânea / 403/429 = rate limit -> retry automático
      if ((res.status === 409 || res.status === 403 || res.status === 429) && retryCount < 2) {
        isSaving = false;
        await new Promise(r => setTimeout(r, 800 * (retryCount + 1)));
        return saveToGist(retryCount + 1);
      }
      throw new Error(msg);
    }

    setSyncStatus('ok', 'Sincronizado');
  } catch(e) {
    setSyncStatus('error', 'Erro ao salvar');
    if (retryCount === 0) {
      showToast('Aviso: dados salvos localmente. GitHub: ' + e.message, 'error');
    }
    console.error('saveToGist error:', e);
  } finally {
    isSaving = false;
    if (pendingSave) {
      pendingSave = false;
      saveToGist();
    }
  }
}

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveToGist(), 1500);
}

// ══════════════════════════════════════════════════════════
//  SETTINGS — TOKEN / GIST / IMPORT / EXPORT
// ══════════════════════════════════════════════════════════
async function saveSettings() {
  cfg.token  = document.getElementById('cfg-token').value.trim();
  cfg.gistId = document.getElementById('cfg-gist-id').value.trim();
  localStorage.setItem('rpg_token', cfg.token);
  localStorage.setItem('rpg_gist',  cfg.gistId);
  closeSettings();
  if (!cfg.token) { showToast('Token não informado — dados salvos localmente', 'info'); return; }
  if (cfg.gistId) {
    showToast('Carregando do GitHub...', 'info');
    const ok = await loadFromGist();
    if (ok) { render(); showToast('Sincronizado com sucesso!', 'success'); return; }
  }
  await saveToGist();
  showToast('Configurações salvas!', 'success');
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'rpg-market-backup.json';
  a.click();
}

function importJSON() { document.getElementById('import-file').click(); }

function handleImport(e) {
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = ev => {
    try {
      state = JSON.parse(ev.target.result);
      if (!Array.isArray(state.notes)) state.notes = [];
      render();
      scheduleSave();
      showToast('Dados importados com sucesso!', 'success');
    } catch(err) {
      showToast('Arquivo inválido', 'error');
    }
  };
  r.readAsText(file);
}

// ══════════════════════════════════════════════════════════
//  STORAGE DIAGNOSTIC (uso de armazenamento, exibido nas Configurações)
// ══════════════════════════════════════════════════════════
// Gist tem limite de ~1MB por arquivo de forma confortável (limite real é maior, mas
// a partir disso a API começa a recusar ou ficar lenta). localStorage geralmente tem 5-10MB.
const STORAGE_SOFT_LIMIT = 900 * 1024; // ~900KB - ponto de alerta

function updateStorageDiagnostic() {
  const json = JSON.stringify(state);
  const totalBytes = new Blob([json]).size;
  const totalKB = (totalBytes / 1024).toFixed(0);
  const totalMB = (totalBytes / 1024 / 1024).toFixed(2);

  // Calcula quanto é só de imagens (base64)
  let imgBytes = 0, imgCount = 0;
  state.items.forEach(i => {
    if (i.image) { imgBytes += new Blob([i.image]).size; imgCount++; }
  });
  const imgKB = (imgBytes / 1024).toFixed(0);
  const pct = Math.min(100, Math.round((totalBytes / STORAGE_SOFT_LIMIT) * 100));

  const sizeEl = document.getElementById('storage-size');
  const barEl  = document.getElementById('storage-bar');
  const detEl  = document.getElementById('storage-detail');
  if (!sizeEl) return;

  sizeEl.textContent = totalBytes > 1024*1024 ? totalMB + ' MB' : totalKB + ' KB';
  barEl.style.width = pct + '%';
  barEl.style.background = pct > 90 ? 'var(--danger)' : pct > 65 ? 'var(--warning)' : 'var(--success)';

  detEl.textContent = imgCount
    ? imgCount + ' foto(s) usando ' + imgKB + ' KB de ' + totalKB + ' KB total'
    : 'Nenhuma foto cadastrada ainda';

  if (pct > 90) {
    detEl.innerHTML += '<br><span style="color:var(--danger)">⚠️ Próximo do limite de armazenamento</span>';
  }
}
