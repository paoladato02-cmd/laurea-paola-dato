# 🎓 Laurea Paola Dato — Sito Invito

Sito web per l'invito alla festa di laurea di **Dott.ssa Paola Dato** — Laurea in Management.

**Hotel Plaza, Viale Ruggero di Lauria 43, Catania — 3 Luglio 2026, ore 19:30**

---

## Funzionalità

- **RSVP** — Gli ospiti confermano la presenza con nome, cognome e numero di accompagnatori
- **Upload Foto** — Caricamento automatico su Google Drive
- **Lista Regalo** — Sezione dedicata ai regali (da configurare)

---

## Configurazione Google Drive

1. Vai su [Google Drive](https://drive.google.com) e crea una cartella chiamata `Foto Laurea Paola`
2. Copia l'ID dalla URL (es: `https://drive.google.com/drive/folders/ABC123` → ID = `ABC123`)
3. Vai su [Google Apps Script](https://script.google.com) e crea un nuovo progetto
4. Incolla il contenuto di `google-apps-script.js`
5. Sostituisci `YOUR_GOOGLE_DRIVE_FOLDER_ID` con il tuo ID cartella
6. Clicca **Distribuisci → Nuova distribuzione → App web**
   - Esegui come: **Me**
   - Chi ha accesso: **Chiunque**
7. Copia l'URL della Web App
8. In `app.js`, sostituisci `YOUR_GOOGLE_APPS_SCRIPT_URL` con l'URL copiato

---

## Deploy su Cloudflare Pages

Il sito è già collegato a Cloudflare Pages tramite GitHub.
Ogni push su `main` aggiorna automaticamente il sito.

---

## Struttura file

```
laurea-paola-dato/
├── index.html              # Pagina principale
├── style.css               # Stili (tema crema/bordeaux/oro)
├── app.js                  # Logica JavaScript
├── invito.webp             # Immagine decorativa
├── google-apps-script.js   # Script per upload Google Drive
└── README.md               # Questo file
```
