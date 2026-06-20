/**
 * Google Apps Script — Upload foto su Google Drive
 * 
 * ISTRUZIONI:
 * 1. Vai su https://script.google.com e crea un nuovo progetto
 * 2. Incolla questo codice
 * 3. Modifica FOLDER_ID con l'ID della cartella Google Drive dove vuoi salvare le foto
 * 4. Clicca su "Distribuisci" > "Nuova distribuzione" > "App web"
 *    - Esegui come: Me
 *    - Chi ha accesso: Chiunque
 * 5. Copia l'URL della Web App e incollalo in app.js dove c'è GOOGLE_SCRIPT_URL
 */

// ID della cartella Google Drive (dalla URL: drive.google.com/drive/folders/QUESTO_ID)
const FOLDER_ID = 'YOUR_GOOGLE_DRIVE_FOLDER_ID';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    const folder = DriveApp.getFolderById(FOLDER_ID);
    
    // Crea sottocartella per ogni ospite se non esiste
    let subFolder;
    const subFolderName = data.nome || 'Ospite';
    const existing = folder.getFoldersByName(subFolderName);
    if (existing.hasNext()) {
      subFolder = existing.next();
    } else {
      subFolder = folder.createFolder(subFolderName);
    }
    
    // Decodifica il file base64 e salvalo
    const blob = Utilities.newBlob(
      Utilities.base64Decode(data.data),
      data.mimeType,
      data.fileName
    );
    
    subFolder.createFile(blob);
    
    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Funzione per gestire le richieste OPTIONS (CORS preflight)
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'Laurea Paola Dato - Upload Service' }))
    .setMimeType(ContentService.MimeType.JSON);
}
