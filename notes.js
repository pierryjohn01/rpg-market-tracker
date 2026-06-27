// ══════════════════════════════════════════════════════════
//  NOTES (Anotações)
// ══════════════════════════════════════════════════════════
function renderNotes() {
  const grid = document.getElementById('notes-grid');
  const meta = document.getElementById('notes-meta');
  const notes = [...state.notes].sort((a,b) => (b.updatedAt||'').localeCompare(a.updatedAt||''));

  meta.textContent = notes.length + ' nota(s)';

  grid.innerHTML = notes.map(n => `
    <div class="list-card">
      <div class="list-card-header">
        <span class="list-name">📝 ${esc(n.title || 'Sem título')}</span>
        <div style="display:flex;gap:5px;align-items:center">
          <button class="btn btn-ghost btn-sm btn-icon" onclick="openEditNote('${n.id}')" title="Editar">✏️</button>
          <button class="btn btn-danger btn-sm btn-icon" onclick="deleteNote('${n.id}')" title="Deletar">🗑</button>
        </div>
      </div>
      <div class="note-card-body" onclick="openEditNote('${n.id}')" style="cursor:pointer">
        <div class="note-preview">${esc(n.content || '')}</div>
        <div class="note-date" style="margin-top:8px">${n.updatedAt ? new Date(n.updatedAt).toLocaleString('pt-BR') : ''}</div>
      </div>
    </div>`).join('');

  grid.innerHTML += `<div class="add-list-card" onclick="openAddNote()">
    <span style="font-size:20px">＋</span><span>Nova nota</span>
  </div>`;
}

function openAddNote() {
  editNoteId = null;
  document.getElementById('modal-note-title-input').value = '';
  document.getElementById('modal-note-content').value = '';
  document.getElementById('modal-note-title').textContent = 'Nova Nota';
  document.getElementById('btn-delete-note').style.display = 'none';
  openModal('modal-note');
}

function openEditNote(id) {
  const note = state.notes.find(n => n.id === id);
  if (!note) return;
  editNoteId = id;
  document.getElementById('modal-note-title-input').value = note.title || '';
  document.getElementById('modal-note-content').value = note.content || '';
  document.getElementById('modal-note-title').textContent = 'Editar Nota';
  document.getElementById('btn-delete-note').style.display = 'inline-flex';
  openModal('modal-note');
}

function saveNote() {
  const title = document.getElementById('modal-note-title-input').value.trim();
  const content = document.getElementById('modal-note-content').value.trim();
  if (!title && !content) { showToast('Escreva algo antes de salvar', 'error'); return; }

  if (editNoteId) {
    const note = state.notes.find(n => n.id === editNoteId);
    note.title = title;
    note.content = content;
    note.updatedAt = new Date().toISOString();
  } else {
    state.notes.push({ id: uid(), title, content, updatedAt: new Date().toISOString() });
  }

  closeModal('modal-note');
  renderNotes();
  scheduleSave();
  showToast(editNoteId ? 'Nota atualizada!' : 'Nota criada!', 'success');
}

function deleteNote(id) {
  if (!confirm('Deletar esta nota?')) return;
  state.notes = state.notes.filter(n => n.id !== id);
  closeModal('modal-note');
  renderNotes();
  scheduleSave();
  showToast('Nota removida', 'info');
}

function deleteCurrentNote() {
  if (editNoteId) deleteNote(editNoteId);
}
