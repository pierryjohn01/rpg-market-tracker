// ══════════════════════════════════════════════════════════
//  RENDER
// ══════════════════════════════════════════════════════════
function render() {
  renderSidebar();
  renderContent();
}

function renderSidebar() {
  const el = document.getElementById('groups-list');
  if (!state.groups.length) {
    el.innerHTML = '<div class="no-items" style="font-size:12px;padding:16px">Nenhum grupo ainda</div>';
    return;
  }
  el.innerHTML = state.groups.map(g => {
    const count = state.lists.filter(l => l.groupId === g.id).length;
    return `<div class="group-item ${activeGroup === g.id ? 'active' : ''}" onclick="selectGroup('${g.id}')">
      <span class="group-icon">${g.icon}</span>
      <span class="group-name">${esc(g.name)}</span>
      <span class="group-count">${count}</span>
      <button class="del-btn" onclick="event.stopPropagation();deleteGroup('${g.id}')" title="Deletar">🗑</button>
    </div>`;
  }).join('');
}

function renderContent() {
  const empty = document.getElementById('empty-state');
  const view  = document.getElementById('group-view');

  if (!activeGroup) {
    empty.style.display = 'flex';
    view.style.display = 'none';
    return;
  }

  const grp = state.groups.find(g => g.id === activeGroup);
  if (!grp) { activeGroup = null; renderContent(); return; }

  empty.style.display = 'none';
  view.style.display = 'block';

  const lists = state.lists.filter(l => l.groupId === activeGroup);

  view.innerHTML = `
    <div class="group-view-header">
      <div>
        <div class="group-view-title">${grp.icon} ${esc(grp.name)}</div>
        <div class="group-view-meta">${lists.length} lista(s) · ${state.items.filter(i => lists.some(l=>l.id===i.listId)).length} itens</div>
      </div>
      <button class="btn btn-primary" onclick="openAddList('${activeGroup}')">＋ Nova lista</button>
    </div>
    <div class="lists-grid" id="lists-grid"></div>`;

  const grid = document.getElementById('lists-grid');

  lists.forEach(lst => {
    const items = state.items.filter(i => i.listId === lst.id);
    const isCollapsed = collapsedLists.has(lst.id);
    grid.innerHTML += `
      <div class="list-card" id="lcard-${lst.id}">
        <div class="list-card-header" style="cursor:pointer" onclick="toggleListCollapse('${lst.id}')">
          <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:0">
            <button class="toggle-list-btn ${isCollapsed?'collapsed':''}" id="togglebtn-${lst.id}" onclick="event.stopPropagation();toggleListCollapse('${lst.id}')">
              <i class="chevron">▼</i>
            </button>
            <span class="list-name">📋 ${esc(lst.name)}</span>
            <span class="list-meta" style="flex-shrink:0">${items.length} item(s)</span>
          </div>
          <div style="display:flex;gap:5px;align-items:center" onclick="event.stopPropagation()">
            <button class="btn btn-ghost btn-sm btn-icon" onclick="openAddItem('${lst.id}')" title="Adicionar item">＋</button>
            <button class="btn btn-danger btn-sm btn-icon" onclick="deleteList('${lst.id}')" title="Deletar lista">🗑</button>
          </div>
        </div>
        <div class="list-card-body ${isCollapsed?'collapsed':''}" id="lbody-${lst.id}">
          ${items.length ? items.map(item => renderItemRow(item)).join('') : '<div class="no-items">Nenhum item. Clique em ＋ para adicionar.</div>'}
        </div>
      </div>`;
  });

  // add new list card
  grid.innerHTML += `<div class="add-list-card" onclick="openAddList('${activeGroup}')">
    <span style="font-size:20px">＋</span><span>Nova lista</span>
  </div>`;
}

function renderItemRow(item) {
  const prices = item.prices || [];
  const min = prices.length ? Math.min(...prices.map(p=>p.v)) : null;
  const avg = prices.length ? (prices.reduce((s,p)=>s+p.v,0)/prices.length) : null;
  const fmt = v => v != null ? v.toLocaleString('pt-BR', {minimumFractionDigits:0,maximumFractionDigits:2}) : '—';
  const rarityStyles = getRarityStyle(item.rarity);
  const thumb = item.image
    ? `<img src="${item.image}" alt="">`
    : `<span style="font-size:20px">${rarityStyles.icon}</span>`;

  return `
    <div class="item-row">
      <div class="item-thumb" onclick="openEditItem('${item.id}')">${thumb}</div>
      <div class="item-info">
        <div class="item-name-row">
          <span class="item-name">${esc(item.name)}</span>
          <span class="rarity-badge" style="${rarityStyles.badge}">${rarityStyles.label}</span>
          <span class="speed-badge ${item.speed==='fast'?'speed-fast':'speed-slow'}">${item.speed==='fast'?'⚡ Rápida':'🐢 Devagar'}</span>
        </div>
        <div class="item-prices">
          <div class="price-stat"><span class="price-label">Mínimo</span><span class="price-value min">${fmt(min)}</span></div>
          <div class="price-stat"><span class="price-label">Média</span><span class="price-value avg">${fmt(avg)}</span></div>
          <div class="price-stat"><span class="price-label">Amostras</span><span class="price-value">${prices.length}</span></div>
        </div>
      </div>
      <div class="item-actions">
        <button class="btn btn-ghost btn-sm btn-icon" onclick="openEditItem('${item.id}')" title="Editar">✏️</button>
        <button class="btn btn-danger btn-sm btn-icon" onclick="deleteItem('${item.id}')" title="Deletar">🗑</button>
      </div>
    </div>`;
}
