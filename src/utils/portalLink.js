import configs from '@/configs/config';

/**
 * Zentrale Stelle fuer KUNDENLINKS ins Unterlagen-Portal.
 *
 * Hintergrund: die Kundenstrecke /portal/<id> lag frueher auf der oeffentlichen
 * Website (configs.publicURL). Seit der Portierung laeuft sie NATIV in der Suite,
 * also unter configs.portalURL (dev http://localhost:4000, prod
 * https://app.easyfin.io). Wer einen Portal-Link baut, nimmt ausschliesslich
 * diese Funktion — sonst entstehen wieder tote Links auf Port 3000.
 *
 * `basis` ist nur fuer Tests/Sonderfaelle da; im Produktivpfad bleibt es leer.
 */
export function portalLinkBauen({ id, offerId, integrationId, caseId, basis } = {}) {
  const kennung = String(id ?? '').trim();
  if (!kennung) return '';

  const wurzel = String(basis || configs.portalURL || configs.appURL || '').replace(/\/+$/, '');

  const parameter = new URLSearchParams();
  if (offerId) parameter.set('offerId', String(offerId));
  // integrationId/caseId gehoeren zusammen (Fremdsystem-Faelle) und werden nur
  // gesetzt, wenn keine offerId vorliegt — genau wie im Portal-Abruf selbst.
  if (!offerId && integrationId) parameter.set('integrationId', String(integrationId));
  if (!offerId && caseId) parameter.set('caseId', String(caseId));

  const anhang = parameter.toString();

  return `${wurzel}/portal/${encodeURIComponent(kennung)}${anhang ? `?${anhang}` : ''}`;
}

/** Basis-URL des Kundenportals ohne Pfad — z. B. fuer Anzeige-/Hinweistexte. */
export function portalBasis() {
  return String(configs.portalURL || configs.appURL || '').replace(/\/+$/, '');
}

export default portalLinkBauen;
