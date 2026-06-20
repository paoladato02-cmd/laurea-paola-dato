/* ============================================
   CONFIGURAZIONE
   ============================================ */

// Google Drive Upload — inserire il Web App URL dello script Google Apps Script
const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL';

// Chiave localStorage per salvare i dati RSVP localmente
const STORAGE_KEY = 'laurea_paola_dato_rsvp';

/* ============================================
   NAVIGAZIONE SEZIONI
   ============================================ */
function showSection(id) {
  // Nascondi tutte le sezioni
  document.querySelectorAll('.content-section').forEach(s => {
    s.style.display = 'none';
    s.classList.remove('active');
  });

  // Mostra la sezione selezionata
  const target = document.getElementById('section-' + id);
  if (target) {
    target.style.display = 'block';
    target.classList.add('active');
  }

  // Aggiorna i bottoni nav
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.querySelector(`.nav-btn[onclick="showSection('${id}')"]`);
  if (activeBtn) activeBtn.classList.add('active');

  // Se si va alla sezione foto, aggiorna la galleria
  if (id === 'foto') renderGalleria();
}

/* ============================================
   RSVP — LOGICA FORM
   ============================================ */
function togglePartecipanti() {
  const partecipa = document.querySelector('input[name="partecipa"]:checked');
  const numGroup = document.getElementById('numPartecipantiGroup');
  const accompGroup = document.getElementById('accompagnatoriGroup');

  if (partecipa && partecipa.value === 'si') {
    numGroup.style.display = 'flex';
  } else {
    numGroup.style.display = 'none';
    accompGroup.style.display = 'none';
    document.getElementById('numPartecipanti').value = '';
    document.getElementById('accompagnatoriInputs').innerHTML = '';
  }
}

function toggleAccompagnatori() {
  const num = parseInt(document.getElementById('numPartecipanti').value);
  const accompGroup = document.getElementById('accompagnatoriGroup');
  const accompInputs = document.getElementById('accompagnatoriInputs');

  if (num > 1) {
    accompGroup.style.display = 'flex';
    accompInputs.innerHTML = '';
    for (let i = 1; i < num; i++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'accompagnatore-input';
      input.placeholder = `Accompagnatore ${i} – Nome e Cognome`;
      input.name = `accompagnatore_${i}`;
      accompInputs.appendChild(input);
    }
  } else {
    accompGroup.style.display = 'none';
    accompInputs.innerHTML = '';
  }
}

/* ============================================
   RSVP — SUBMIT
   ============================================ */
document.getElementById('rsvpForm').addEventListener('submit', function (e) {
  e.preventDefault();

  const nome = document.getElementById('nome').value.trim();
  const cognome = document.getElementById('cognome').value.trim();
  const partecipa = document.querySelector('input[name="partecipa"]:checked');
  const numPartecipanti = document.getElementById('numPartecipanti').value;
  const messaggio = document.getElementById('messaggio').value.trim();

  if (!partecipa) {
    showToast('Seleziona se partecipi o meno.');
    return;
  }

  // Raccoglie accompagnatori
  const accompagnatori = [];
  if (partecipa.value === 'si' && parseInt(numPartecipanti) > 1) {
    document.querySelectorAll('.accompagnatore-input').forEach(inp => {
      if (inp.value.trim()) accompagnatori.push(inp.value.trim());
    });
  }

  const entry = {
    id: Date.now(),
    nome,
    cognome,
    partecipa: partecipa.value,
    numPartecipanti: partecipa.value === 'si' ? (parseInt(numPartecipanti) || 1) : 0,
    accompagnatori,
    messaggio,
    timestamp: new Date().toLocaleString('it-IT')
  };

  // Salva in localStorage
  const lista = getRSVPList();
  lista.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));

  // Mostra messaggio di successo
  document.getElementById('rsvpForm').style.display = 'none';
  const successMsg = document.getElementById('rsvpSuccessMsg');
  if (partecipa.value === 'si') {
    successMsg.textContent = `Non vediamo l'ora di festeggiare con te, ${nome}! Ci vediamo il 3 Luglio all'Hotel Plaza.`;
  } else {
    successMsg.textContent = `Grazie per averci fatto sapere, ${nome}. Ci mancherai!`;
  }
  document.getElementById('rsvpSuccess').style.display = 'block';

  // Aggiorna la lista
  renderPartecipanti();
  showToast('Risposta inviata con successo!');
});

/* ============================================
   RSVP — RENDER LISTA
   ============================================ */
function getRSVPList() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function renderPartecipanti() {
  const lista = getRSVPList().filter(e => e.partecipa === 'si');
  const container = document.getElementById('listaPartecipanti');
  const totale = document.getElementById('totalePartecipanti');

  let totalePers = 0;
  lista.forEach(e => { totalePers += e.numPartecipanti || 1; });
  totale.textContent = totalePers;

  if (lista.length === 0) {
    container.innerHTML = '<p class="empty-msg">Nessuna conferma ancora. Sii il primo!</p>';
    return;
  }

  container.innerHTML = lista.map(entry => {
    const iniziali = (entry.nome[0] + (entry.cognome[0] || '')).toUpperCase();
    let dettaglio = '';
    if (entry.numPartecipanti > 1) {
      dettaglio = `+${entry.numPartecipanti - 1} accompagnatore/i`;
      if (entry.accompagnatori && entry.accompagnatori.length > 0) {
        dettaglio += ` (${entry.accompagnatori.join(', ')})`;
      }
    } else {
      dettaglio = 'Solo';
    }
    return `
      <div class="partecipante-item">
        <div class="partecipante-avatar">${iniziali}</div>
        <div class="partecipante-info">
          <div class="partecipante-nome">${entry.nome} ${entry.cognome}</div>
          <div class="partecipante-dettaglio">${dettaglio}</div>
        </div>
      </div>
    `;
  }).join('');
}

/* ============================================
   UPLOAD FOTO — ANTEPRIMA
   ============================================ */
document.getElementById('fotoFiles').addEventListener('change', function () {
  const preview = document.getElementById('filePreview');
  preview.innerHTML = '';

  Array.from(this.files).forEach(file => {
    const item = document.createElement('div');
    item.className = 'preview-item';

    if (file.type.startsWith('image/')) {
      const img = document.createElement('img');
      img.src = URL.createObjectURL(file);
      item.appendChild(img);
    } else {
      const icon = document.createElement('div');
      icon.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:1.8rem;background:#f0e8d5;';
      icon.textContent = '🎬';
      item.appendChild(icon);
    }

    const name = document.createElement('div');
    name.className = 'preview-name';
    name.textContent = file.name;
    item.appendChild(name);

    preview.appendChild(item);
  });
});

// Drag & Drop
const uploadArea = document.getElementById('uploadArea');
uploadArea.addEventListener('dragover', e => { e.preventDefault(); uploadArea.classList.add('drag-over'); });
uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
uploadArea.addEventListener('drop', e => {
  e.preventDefault();
  uploadArea.classList.remove('drag-over');
  document.getElementById('fotoFiles').files = e.dataTransfer.files;
  document.getElementById('fotoFiles').dispatchEvent(new Event('change'));
});

/* ============================================
   UPLOAD FOTO — SUBMIT (Google Drive via Apps Script)
   ============================================ */
document.getElementById('fotoForm').addEventListener('submit', async function (e) {
  e.preventDefault();

  const nomeUtente = document.getElementById('fotoNome').value.trim();
  const files = document.getElementById('fotoFiles').files;

  if (!nomeUtente) { showToast('Inserisci il tuo nome prima di caricare.'); return; }
  if (files.length === 0) { showToast('Seleziona almeno una foto.'); return; }

  // Controlla se lo script URL è configurato
  if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL') {
    showToast('Integrazione Google Drive non ancora configurata.');
    // Salva comunque in locale per demo
    savePhotosLocally(nomeUtente, files);
    return;
  }

  document.getElementById('uploadProgress').style.display = 'block';
  document.getElementById('uploadBtn').disabled = true;

  let uploaded = 0;
  const errors = [];

  for (const file of Array.from(files)) {
    try {
      const base64 = await fileToBase64(file);
      const payload = {
        nome: nomeUtente,
        fileName: file.name,
        mimeType: file.type,
        data: base64
      };

      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Errore server');
      uploaded++;

      const progress = Math.round((uploaded / files.length) * 100);
      document.getElementById('progressFill').style.width = progress + '%';
      document.getElementById('progressMsg').textContent = `Caricamento ${uploaded}/${files.length}...`;

    } catch (err) {
      errors.push(file.name);
    }
  }

  document.getElementById('uploadProgress').style.display = 'none';
  document.getElementById('uploadBtn').disabled = false;

  if (errors.length === 0) {
    document.getElementById('fotoForm').style.display = 'none';
    document.getElementById('uploadSuccess').style.display = 'block';
    showToast('Foto caricate con successo!');
  } else {
    showToast(`Caricati ${uploaded}/${files.length} file. Errori: ${errors.join(', ')}`);
  }
});

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Salvataggio locale per demo (senza Google Drive configurato)
function savePhotosLocally(nome, files) {
  const stored = JSON.parse(localStorage.getItem('laurea_foto') || '[]');
  Array.from(files).forEach(file => {
    const reader = new FileReader();
    reader.onload = () => {
      stored.push({ nome, fileName: file.name, src: reader.result, ts: Date.now() });
      localStorage.setItem('laurea_foto', JSON.stringify(stored));
      renderGalleria();
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('fotoForm').style.display = 'none';
  document.getElementById('uploadSuccess').style.display = 'block';
  showToast('Foto salvate localmente (Google Drive non ancora configurato).');
}

/* ============================================
   GALLERIA
   ============================================ */
function renderGalleria() {
  const stored = JSON.parse(localStorage.getItem('laurea_foto') || '[]');
  const container = document.getElementById('galleria');

  if (stored.length === 0) {
    container.innerHTML = '<p class="empty-msg">Nessuna foto ancora. Sii il primo a condividere!</p>';
    return;
  }

  container.innerHTML = stored.map(item => `
    <div class="galleria-item" onclick="openLightbox('${item.src}')">
      <img src="${item.src}" alt="Foto di ${item.nome}" loading="lazy" />
    </div>
  `).join('');
}

function openLightbox(src) {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position:fixed;top:0;left:0;right:0;bottom:0;
    background:rgba(0,0,0,0.9);z-index:10000;
    display:flex;align-items:center;justify-content:center;
    cursor:pointer;
  `;
  const img = document.createElement('img');
  img.src = src;
  img.style.cssText = 'max-width:90vw;max-height:90vh;border-radius:4px;';
  overlay.appendChild(img);
  overlay.addEventListener('click', () => document.body.removeChild(overlay));
  document.body.appendChild(overlay);
}

/* ============================================
   TOAST NOTIFICATION
   ============================================ */
function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

/* ============================================
   INIT
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  renderPartecipanti();
  renderGalleria();
});
