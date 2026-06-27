// ══════════════════════════════════════════════════════════
//  GROUPS
// ══════════════════════════════════════════════════════════
function openAddGroup() { openModal('modal-group'); }

function saveGroup() {
  const icon = document.getElementById('grp-icon').value.trim() || '🗃️';
  const name = document.getElementById('grp-name').value.trim();
  if (!name) { showToast('Digite um nome para o grupo', 'error'); return; }
  state.groups.push({ id: uid(), icon, name });
  closeModal('modal-group');
  document.getElementById('grp-name').value = '';
  render();
  scheduleSave();
  showToast('Grupo criado!', 'success');
}

function selectGroup(id) {
  activeGroup = id;
  closeSidebar();
  render();
}

function deleteGroup(id) {
  if (!confirm('Deletar este grupo e todas as suas listas e itens?')) return;
  const listIds = state.lists.filter(l=>l.groupId===id).map(l=>l.id);
  state.items  = state.items.filter(i=>!listIds.includes(i.listId));
  state.lists  = state.lists.filter(l=>l.groupId!==id);
  state.groups = state.groups.filter(g=>g.id!==id);
  if (activeGroup === id) activeGroup = null;
  render();
  scheduleSave();
  showToast('Grupo removido', 'info');
}
