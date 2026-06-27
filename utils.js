// ══════════════════════════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════════════════════════
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2,6); }
function esc(s) { return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

// ══════════════════════════════════════════════════════════
//  RARITY
// ══════════════════════════════════════════════════════════
function getRarityStyle(r) {
  const map = {
    black:  { label:'Comum',    icon:'⬜', badge:'color:#aaa;border-color:#4a4a4a;background:#1e1e1e' },
    green:  { label:'Incomum',  icon:'💚', badge:'color:#3ecf8e;border-color:#1a9e5a;background:rgba(26,158,90,.15)' },
    blue:   { label:'Raro',     icon:'💙', badge:'color:#6699ff;border-color:#2264d1;background:rgba(34,100,209,.15)' },
    purple: { label:'Ultrararo',    icon:'💜', badge:'color:#b87ffe;border-color:#7c3aed;background:rgba(124,58,237,.15)' },
    yellow: { label:'Lendário', icon:'💛', badge:'color:#f5c842;border-color:#d4a017;background:rgba(212,160,23,.15)' },
    orange: { label:'Artefato', icon:'🔶', badge:'color:#ff9a42;border-color:#c96a18;background:rgba(201,106,24,.15)' },
  };
  return map[r] || map.black;
}

// ══════════════════════════════════════════════════════════
//  IMAGE COMPRESSION (usado ao anexar foto a um item)
// ══════════════════════════════════════════════════════════
// Comprime e redimensiona a imagem para um thumbnail leve (~max 220px, JPEG ~70%)
// Isso evita estourar o limite de armazenamento do localStorage e do Gist
function compressImage(img, maxSize = 220, quality = 0.7) {
  let w = img.width, h = img.height;
  if (w > h) { if (w > maxSize) { h = Math.round(h * maxSize / w); w = maxSize; } }
  else       { if (h > maxSize) { w = Math.round(w * maxSize / h); h = maxSize; } }

  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);

  // Tenta JPEG primeiro (mais leve); cai para PNG só se necessário
  let dataUrl = canvas.toDataURL('image/jpeg', quality);

  // Se ainda estiver grande (>80KB em base64), comprime mais
  if (dataUrl.length > 80000 && quality > 0.4) {
    dataUrl = canvas.toDataURL('image/jpeg', 0.45);
  }
  return dataUrl;
}
