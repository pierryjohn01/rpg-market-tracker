// ══════════════════════════════════════════════════════════
//  ITEMS
// ══════════════════════════════════════════════════════════
function openAddItem(listId) {
  editItemId = null;
  currentItemImg = null;
  selectedRarity = 'black';
  tempPrices = [];
  document.getElementById('item-name-input').value = '';
  document.getElementById('item-speed').value = 'fast';
  document.getElementById('new-price-input').value = '';
  document.getElementById('modal-item-title').textContent = 'Adicionar Item';
  document.getElementById('img-preview-container').innerHTML = '<div class="upload-icon">📷</div><p style="font-size:10px">Clique</p>';
  updateRarityPicker();
  renderPricesModal();
  hideAutocomplete();
  document.getElementById('modal-item').dataset.listId = listId;
  openModal('modal-item');
}

function openEditItem(itemId) {
  const item = state.items.find(i=>i.id===itemId);
  if (!item) return;
  editItemId = itemId;
  currentItemImg = item.image || null;
  selectedRarity = item.rarity || 'black';
  tempPrices = [...(item.prices||[])];
  document.getElementById('item-name-input').value = item.name;
  document.getElementById('item-speed').value = item.speed || 'fast';
  document.getElementById('new-price-input').value = '';
  document.getElementById('modal-item-title').textContent = 'Editar Item';
  if (item.image) {
    document.getElementById('img-preview-container').innerHTML = `<img src="${item.image}" class="img-preview">`;
  } else {
    document.getElementById('img-preview-container').innerHTML = '<div class="upload-icon">📷</div><p style="font-size:10px">Clique</p>';
  }
  updateRarityPicker();
  renderPricesModal();
  openModal('modal-item');
}

function saveItem() {
  const name  = document.getElementById('item-name-input').value.trim();
  const speed = document.getElementById('item-speed').value;
  if (!name) { showToast('Digite o nome do item', 'error'); return; }

  if (editItemId) {
    const item = state.items.find(i=>i.id===editItemId);
    item.name   = name;
    item.speed  = speed;
    item.rarity = selectedRarity;
    item.image  = currentItemImg;
    item.prices = tempPrices;
  } else {
    const listId = document.getElementById('modal-item').dataset.listId;
    state.items.push({ id:uid(), listId, name, speed, rarity:selectedRarity, image:currentItemImg, prices:tempPrices });
  }

  closeModal('modal-item');
  render();
  scheduleSave();
  showToast(editItemId ? 'Item atualizado!' : 'Item adicionado!', 'success');
}

function deleteItem(id) {
  if (!confirm('Deletar este item?')) return;
  state.items = state.items.filter(i=>i.id!==id);
  render();
  scheduleSave();
  showToast('Item removido', 'info');
}

// ══════════════════════════════════════════════════════════
//  RARITY PICKER
// ══════════════════════════════════════════════════════════
function pickRarity(r) {
  selectedRarity = r;
  updateRarityPicker();
}

function updateRarityPicker() {
  document.querySelectorAll('.rarity-opt').forEach(el => {
    el.classList.toggle('selected', el.dataset.rarity === selectedRarity);
  });
}

// ══════════════════════════════════════════════════════════
//  IMAGE
// ══════════════════════════════════════════════════════════
function triggerImgUpload() { document.getElementById('item-img-input').click(); }

function handleItemImg(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('Selecione um arquivo de imagem válido', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      currentItemImg = compressImage(img);
      document.getElementById('img-preview-container').innerHTML = `<img src="${currentItemImg}" class="img-preview">`;
    };
    img.onerror = () => showToast('Não foi possível processar a imagem', 'error');
    img.src = ev.target.result;
  };
  reader.onerror = () => showToast('Erro ao ler o arquivo', 'error');
  reader.readAsDataURL(file);
}

// ══════════════════════════════════════════════════════════
//  AUTOCOMPLETE - auto-fill image/rarity from existing items by name
// ══════════════════════════════════════════════════════════
let acActive = -1;

function onItemNameInput(e) {
  const q = e.target.value.trim().toLowerCase();
  if (!q || q.length < 1) { hideAutocomplete(); return; }
  // Busca em TODOS os itens do estado pelo nome
  const found = [];
  const seen  = new Set();
  state.items.forEach(item => {
    const key = item.name.toLowerCase();
    if (key.includes(q) && !seen.has(key)) {
      seen.add(key);
      found.push(item);
    }
  });
  if (!found.length) { hideAutocomplete(); return; }
  showAutocomplete(found);
}

function showAutocomplete(items) {
  let list = document.getElementById('ac-list');
  if (!list) {
    list = document.createElement('div');
    list.id = 'ac-list';
    list.className = 'autocomplete-list';
    const wrapper = document.getElementById('item-name-wrapper');
    if (wrapper) wrapper.appendChild(list);
  }
  acActive = -1;
  list.innerHTML = items.slice(0,8).map((item, i) => {
    const thumb = item.image
      ? `<img src="${item.image}" alt="">`
      : `<div class="ac-icon">${getRarityStyle(item.rarity).icon}</div>`;
    return `<div class="autocomplete-item" data-idx="${i}" onclick="applyAutocomplete('${item.id}')">
      ${thumb}
      <span class="ac-name">${esc(item.name)}</span>
      <span class="ac-rarity">${getRarityStyle(item.rarity).label}</span>
    </div>`;
  }).join('');
  list.style.display = 'block';
}

function hideAutocomplete() {
  const list = document.getElementById('ac-list');
  if (list) list.style.display = 'none';
  acActive = -1;
}

function applyAutocomplete(itemId) {
  const item = state.items.find(i => i.id === itemId);
  if (!item) return;
  document.getElementById('item-name-input').value = item.name;
  // Auto-fill image
  if (item.image) {
    currentItemImg = item.image;
    document.getElementById('img-preview-container').innerHTML = `<img src="${item.image}" class="img-preview">`;
  }
  // Auto-fill rarity
  selectedRarity = item.rarity || 'black';
  updateRarityPicker();
  // Auto-fill speed
  document.getElementById('item-speed').value = item.speed || 'fast';
  hideAutocomplete();
  showToast('Imagem e raridade preenchidas automaticamente!', 'info');
}

// Keyboard nav for autocomplete
document.addEventListener('keydown', e => {
  const list = document.getElementById('ac-list');
  if (!list || list.style.display === 'none') return;
  const rows = list.querySelectorAll('.autocomplete-item');
  if (!rows.length) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); acActive = Math.min(acActive+1, rows.length-1); rows.forEach((r,i)=>r.classList.toggle('ac-active',i===acActive)); }
  if (e.key === 'ArrowUp')   { e.preventDefault(); acActive = Math.max(acActive-1, 0); rows.forEach((r,i)=>r.classList.toggle('ac-active',i===acActive)); }
  if (e.key === 'Enter' && acActive >= 0) { e.preventDefault(); rows[acActive].click(); }
  if (e.key === 'Escape') hideAutocomplete();
});

// Close autocomplete when clicking outside
document.addEventListener('click', e => {
  if (!e.target.closest('#item-name-wrapper') && !e.target.closest('#ac-list')) hideAutocomplete();
});

// ══════════════════════════════════════════════════════════
//  PRICES
// ══════════════════════════════════════════════════════════
function addPriceEntry() {
  const inp = document.getElementById('new-price-input');
  const v = parseFloat(inp.value);
  if (isNaN(v) || v < 0) { showToast('Digite um valor válido', 'error'); return; }
  tempPrices.push({ v, d: new Date().toLocaleDateString('pt-BR') });
  inp.value = '';
  renderPricesModal();
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.getElementById('modal-item').classList.contains('open')) {
    const inp = document.getElementById('new-price-input');
    if (document.activeElement === inp) addPriceEntry();
  }
});

function renderPricesModal() {
  const el = document.getElementById('prices-list-modal');
  const sum = document.getElementById('price-summary');
  if (!tempPrices.length) {
    el.innerHTML = '<div class="no-items" style="padding:8px 0">Nenhum preço registrado</div>';
    sum.innerHTML = '';
    return;
  }
  el.innerHTML = tempPrices.map((p,i) => `
    <div class="price-entry">
      <span class="pval">${p.v.toLocaleString('pt-BR',{minimumFractionDigits:2})}</span>
      <span class="pdate">${p.d}</span>
      <button class="del-price" onclick="removePrice(${i})">✕</button>
    </div>`).join('');

  const vals = tempPrices.map(p=>p.v);
  const min = Math.min(...vals);
  const avg = vals.reduce((s,v)=>s+v,0)/vals.length;
  sum.innerHTML = `
    <div class="price-stat"><span class="price-label">Mínimo</span><span class="price-value min">${min.toLocaleString('pt-BR',{minimumFractionDigits:2})}</span></div>
    <div class="price-stat"><span class="price-label">Média</span><span class="price-value avg">${avg.toLocaleString('pt-BR',{minimumFractionDigits:2})}</span></div>
    <div class="price-stat"><span class="price-label">Amostras</span><span class="price-value">${vals.length}</span></div>`;
}

function removePrice(i) {
  tempPrices.splice(i, 1);
  renderPricesModal();
}
