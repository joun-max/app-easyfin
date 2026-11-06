// ─────────────────────────────────────────────────────────────────────────────
// Companion — Plakette ↔ Browserprofil (rein, testbar: scripts/companionAssertions.mjs).
//
// Martin 10.09.2026: „automatisiert neue browserprofile für die jeweiligen EP2
// zugänge anlegen bei hinterlegung einer neuen EP2 plakette". Regel:
//   · Je Europace-Integration (Plakette = settings.partnerId) genau ein
//     Companion-Profil.
//   · Zuordnung über das Companion-Feld `orgUnit` = 'ep2:<Partner-ID>' —
//     stabil auch, wenn der Anzeigename später umbenannt wird.
//   · Rückfall: ein Profil, dessen Name dem Plaketten-Label entspricht
//     (von Hand angelegt, bevor es die Automatik gab).
//   · Anzeigename = Plaketten-Label; ist der Name im Companion belegt,
//     zweiter Versuch mit „Label (Partner-ID)".
// ─────────────────────────────────────────────────────────────────────────────
export const PROFIL_PRAEFIX = 'ep2:';

const text = (v, n = 120) =>
  String(v ?? '')
    .trim()
    .slice(0, n);

export const profilSchluessel = (partnerId) => `${PROFIL_PRAEFIX}${text(partnerId, 40)}`;

/** Europace-Integrationen der Plattform → Plaketten (nur mit Partner-ID, je ID einmal). */
export function plakettenAusIntegrationen(integrationen) {
  const liste = Array.isArray(integrationen) ? integrationen : [];
  const out = [];
  const gesehen = new Set();
  for (const i of liste) {
    const partnerId = text(i?.settings?.partnerId, 40);
    if (!partnerId || gesehen.has(partnerId)) continue;
    gesehen.add(partnerId);
    out.push({
      integrationId: text(i?._id, 64),
      partnerId,
      label: text(i?.settings?.label, 80) || `Plakette ${partnerId}`,
      modus: text(i?.settings?.mode, 20)
    });
  }

  return out;
}

/** Companion-Profil zu einer Plakette — über orgUnit, sonst über den Namen; null = keins. */
export function profilZurPlakette(profile, plakette) {
  const liste = Array.isArray(profile) ? profile : [];
  const schluessel = profilSchluessel(plakette?.partnerId);
  const label = text(plakette?.label, 80);

  return (
    liste.find((p) => text(p?.orgUnit, 60) === schluessel) ??
    (label ? (liste.find((p) => text(p?.name, 80) === label) ?? null) : null)
  );
}

/** Eingabe für POST /profiles des Companions; `versuch` > 0 hängt die Partner-ID an. */
export function profilVorlage(plakette, versuch = 0) {
  const partnerId = text(plakette?.partnerId, 40);
  const label = text(plakette?.label, 60) || `Plakette ${partnerId}`;
  const name = versuch > 0 ? `${label} (${partnerId})`.slice(0, 80) : label;

  return { name, ep2Username: partnerId, role: 'human', orgUnit: profilSchluessel(partnerId) };
}

/** Plaketten mit ihrem Profil (oder null) — Zeilen für Einstellungen und Menü. */
export function plakettenMitProfil(plaketten, profile) {
  return (Array.isArray(plaketten) ? plaketten : []).map((pl) => ({
    ...pl,
    profil: profilZurPlakette(profile, pl)
  }));
}
