// ══════════════════════════════════════════════════════════
//  STATE
// ══════════════════════════════════════════════════════════
let state = {
  groups: [],  // { id, icon, name }
  lists: [],   // { id, groupId, name }
  items: [],   // { id, listId, name, image, rarity, speed, prices:[] }
  notes: []    // { id, title, content, updatedAt }
};

let cfg = { token: '', gistId: '' };
let activeGroup     = null;
let editItemId       = null;
let editListGroupId  = null;
let currentItemImg   = null;
let selectedRarity   = 'black';
let tempPrices       = [];
let saveTimer        = null;
let collapsedLists   = new Set(); // IDs of collapsed list cards
let currentView      = 'lists';   // 'lists' | 'notes'
let editNoteId        = null;

// ══════════════════════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════════════════════
async function init() {
  cfg.token   = localStorage.getItem('rpg_token') || '';
  cfg.gistId  = localStorage.getItem('rpg_gist')  || '';
  document.getElementById('cfg-token').value   = cfg.token;
  document.getElementById('cfg-gist-id').value = cfg.gistId;
  if (cfg.token && cfg.gistId) {
    setSyncStatus('saving', 'Carregando do GitHub...');
    const ok = await loadFromGist();
    if (!ok) { const loc = localStorage.getItem('rpg_data'); if(loc){try{state=JSON.parse(loc);}catch(e){}} }
  } else {
    const loc = localStorage.getItem('rpg_data'); if(loc){try{state=JSON.parse(loc);}catch(e){}}
    setSyncStatus('warn', cfg.token ? 'Sem Gist ID' : 'Sem token');
  }
  if (!Array.isArray(state.notes)) state.notes = [];
  render();
}
