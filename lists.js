// ══════════════════════════════════════════════════════════
//  LISTS
// ══════════════════════════════════════════════════════════
function openAddList(groupId) {
  editListGroupId = groupId;
  document.getElementById('lst-name').value = '';
  openModal('modal-list');
}

function saveList() {
  const name = document.getElementById('lst-name').value.trim();
  if (!name) { showToast('Digite um nome para a lista', 'error'); return; }
  state.lists.push({ id: uid(), groupId: editListGroupId, name });
  closeModal('modal-list');
  render();
  scheduleSave();
  showToast('Lista criada!', 'success');
}

function deleteList(id) {
  if (!confirm('Deletar esta lista e todos os seus itens?')) return;
  state.items = state.items.filter(i=>i.listId!==id);
  state.lists = state.lists.filter(l=>l.id!==id);
  render();
  scheduleSave();
  showToast('Lista removida', 'info');
}

function toggleListCollapse(listId) {
  if (collapsedLists.has(listId)) {
    collapsedLists.delete(listId);
  } else {
    collapsedLists.add(listId);
  }
  // Toggle DOM directly without full re-render (smooth animation)
  const body = document.getElementById('lbody-' + listId);
  const btn  = document.getElementById('togglebtn-' + listId);
  if (body) body.classList.toggle('collapsed', collapsedLists.has(listId));
  if (btn)  btn.classList.toggle('collapsed',  collapsedLists.has(listId));
}
