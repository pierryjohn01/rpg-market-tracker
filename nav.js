// ══════════════════════════════════════════════════════════
//  SIDEBAR (mobile)
// ══════════════════════════════════════════════════════════
function toggleSidebar(){ document.getElementById("sidebar").classList.toggle("mobile-open"); }
function closeSidebar(){ document.getElementById("sidebar").classList.remove("mobile-open"); }

// ══════════════════════════════════════════════════════════
//  MAIN NAV — Nova Lista / Anotações / Configurações
// ══════════════════════════════════════════════════════════
function switchView(view) {
  currentView = view;

  document.querySelectorAll('.nav-btn[data-view]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });

  const isLists = view === 'lists';
  document.getElementById('sidebar').style.display = isLists ? '' : 'none';
  document.getElementById('content').style.display = isLists ? '' : 'none';
  document.getElementById('notes-view').style.display = isLists ? 'none' : '';

  if (view === 'notes') renderNotes();
}

// Ação do item "Nova Lista" da navbar: garante que estamos na visão de listas
// e abre a criação de uma nova lista (pedindo um grupo, se necessário)
function navNovaLista() {
  switchView('lists');
  if (activeGroup) {
    openAddList(activeGroup);
  } else {
    showToast('Selecione ou crie um grupo na barra lateral primeiro', 'info');
  }
}

// ══════════════════════════════════════════════════════════
//  SETTINGS PANEL
// ══════════════════════════════════════════════════════════
function openSettings() {
  document.getElementById('settings-panel').classList.add('open');
  updateStorageDiagnostic();
}
function closeSettings() { document.getElementById('settings-panel').classList.remove('open'); }
