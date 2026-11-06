// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — EINE Datei in den Eingangskorb eines Falls legen (Browser).
//
// Das ist der bestehende Speicherweg des EasyDocs-Eingangskorbs
// (template/DocumentPreview.jsx → uploadToCase, Ep2ImportModal → ablegen),
// hier nur an einer Stelle gebündelt, damit Fall-Drop-Zone und EasyDocs
// dieselbe Logik teilen:
//
//   1. POST <api>/aws/s3/signed-url        generateSignedUrl (type BANK_DOCUMENT)
//   2. PUT  <signedUrl>                    uploadViaSignedUrl (Bytes direkt nach S3)
//   3. POST <api>/documents/{fall}/upload-doc-case
//                                          uploadFileToCaseId → Eingangskorb
//                                          („Nicht kategorisiert"), dort greifen
//                                          „Automatisch zuordnen"/KI-Klassifikation.
//
// Serverseitige Gegenstücke mit identischen Pfaden/Nutzlasten:
// src/pages/api/easydocs/ep2-import/[caseId]/uebernehmen.js und das
// MCP-Werkzeug dokument_hochladen (src/pages/api/mcp/index.js).
// ─────────────────────────────────────────────────────────────────────────────
import { uploadFileToCaseId } from '@/services/api';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';

import { ablageSchluessel, mimeTyp, sauberDateiname } from './fallDropZone';

/**
 * @param {object} p
 * @param {string} p.caseId       EasyFin-Antrags-Id (= /easydocs/<id>)
 * @param {string} p.companyId    Firma des eingeloggten Nutzers (user.roleData.companyId)
 * @param {File|Blob} p.datei
 * @param {string} [p.name]       Anzeigename (Standard: bereinigter Dateiname)
 * @param {string} [p.typ]        MIME-Typ (Standard: aus Datei/Endung)
 * @param {(prozent:number)=>void} [p.onFortschritt]
 * @returns {Promise<{ ok: true, key: string } | { ok: false, grund: string }>}
 */
export async function inEingangskorbHochladen({
  caseId,
  companyId,
  datei,
  name,
  typ,
  onFortschritt
}) {
  try {
    if (!caseId) return { ok: false, grund: 'Kein EasyDocs-Fall' };
    if (!companyId) return { ok: false, grund: 'Firma des Nutzers unbekannt — neu anmelden' };
    if (!datei) return { ok: false, grund: 'Keine Datei' };

    const contentType = typ || mimeTyp(datei) || 'application/pdf';
    const key = ablageSchluessel(companyId, caseId);

    const signiert = await generateSignedUrl({
      key,
      contentType,
      type: 'BANK_DOCUMENT',
      caseId
    });
    const signedUrl = signiert?.data?.signedUrl;

    if (!signiert?.success || !signedUrl) {
      return { ok: false, grund: 'Signierte Ablage-Adresse nicht erhalten' };
    }

    const hoch = await uploadViaSignedUrl({
      file: datei,
      contentType,
      url: signedUrl,
      onUploadProgress: onFortschritt
        ? (e) => {
            if (e?.total) onFortschritt(Math.min(99, Math.round((e.loaded / e.total) * 100)));
          }
        : undefined
    });

    if (hoch?.status !== 200) return { ok: false, grund: 'Upload in den Speicher fehlgeschlagen' };

    const reg = await uploadFileToCaseId(caseId, {
      name: name || sauberDateiname(datei.name),
      // Der Backend-Schlüssel zählt; der eigene ist identisch, falls er fehlt.
      path: signiert?.data?.key || key,
      fileSize: datei.size,
      fileType: contentType
    });

    if (!reg?.data?.success) {
      return {
        ok: false,
        grund: reg?.error?.message || reg?.data?.message || 'Registrierung in EasyDocs abgelehnt'
      };
    }

    onFortschritt?.(100);

    return { ok: true, key };
  } catch (fehler) {
    return { ok: false, grund: fehler?.message || 'Upload fehlgeschlagen' };
  }
}
