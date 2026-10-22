// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Auswahlkatalog Energieanbieter und Netzbetreiber für die
// Energieverträge und die Solaranlagen der Pro-Akte.
//
// Martin 30.09.2026: „energieverträge erfasst steht Energieanbieter müssen per
// drag and drop auswählbar sein" — umgesetzt als Auswahlliste mit Suche
// (FeldKatalog typ 'katalog' = MUI-Autocomplete, freeSolo). Ein Name, der nicht
// in der Liste steht, bleibt als Freitext erlaubt.
//
// DATENHALTUNG UNVERÄNDERT: gespeichert wird weiter nur der Anbietername als
// Text im bisherigen Feld (energieVertraege[i].anbieter bzw. .netzbetreiber).
// Der Katalog ist reine Vorschlagsliste — kein Id-Feld am Vertrag.
//
// QUELLE Versorger: die Bibi-Anbieterpflege
// (moduleNativ/bibi/daten/energieanbieter-katalog.json, 137 Einträge mit
// Rechtsnamen). Für die Auswahl stehen hier die Markennamen, wie sie auf der
// Rechnung stehen; `bibiId` verweist auf den Bibi-Eintrag (Assertions prüfen,
// dass jede Id dort existiert). Einträge ohne `bibiId` sind ergänzt (Altmarken,
// Rhein-Main-Region). Die 73-KB-JSON wird bewusst NICHT in die Akte geladen.
//
// QUELLE Netzbetreiber: kuratierte Liste der großen Verteilnetzbetreiber
// Strom/Gas (Stand 09/2026). Übertragungsnetzbetreiber fehlen bewusst — auf
// Haushaltsrechnungen steht immer der Verteilnetzbetreiber.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {{ name: string, bibiId?: string,
 *   kategorie: 'konzern'|'digital'|'oeko'|'discounter'|'stadtwerk' }} Energieanbieter
 */

/** @type {Energieanbieter[]} */
export const ENERGIEANBIETER = [
  // ── Konzerne / bundesweite Marken ────────────────────────────────────────
  { name: 'E.ON', bibiId: 'eon', kategorie: 'konzern' },
  { name: 'EnBW', bibiId: 'enbw', kategorie: 'konzern' },
  { name: 'Vattenfall', bibiId: 'vattenfall', kategorie: 'konzern' },
  // Altverträge: das Endkundengeschäft von RWE/innogy liegt heute bei E.ON.
  { name: 'innogy (heute E.ON)', kategorie: 'konzern' },
  { name: 'RWE (heute E.ON)', kategorie: 'konzern' },
  { name: 'EWE', bibiId: 'ewe', kategorie: 'konzern' },
  { name: 'LEW Lechwerke', bibiId: 'lew', kategorie: 'konzern' },
  { name: 'MVV Energie', bibiId: 'mvv', kategorie: 'konzern' },
  { name: 'Yello', bibiId: 'yello', kategorie: 'konzern' },
  { name: 'eprimo', bibiId: 'eprimo', kategorie: 'konzern' },
  { name: 'E wie Einfach', bibiId: 'ewieeinfach', kategorie: 'konzern' },
  // ── Digitale Anbieter ────────────────────────────────────────────────────
  { name: 'Octopus Energy', bibiId: 'octopus', kategorie: 'digital' },
  { name: 'Tibber', bibiId: 'tibber', kategorie: 'digital' },
  { name: 'Ostrom', bibiId: 'ostrom', kategorie: 'digital' },
  { name: 'Rabot Energy', bibiId: 'rabot', kategorie: 'digital' },
  { name: 'aWATTar', bibiId: 'awattar', kategorie: 'digital' },
  { name: '1KOMMA5°', bibiId: '1komma5', kategorie: 'digital' },
  { name: 'Enpal', bibiId: 'enpal', kategorie: 'digital' },
  { name: 'MAINGAU Energie', bibiId: 'maingau', kategorie: 'digital' },
  { name: 'Corrently (STROMDAO)', bibiId: 'corrently', kategorie: 'digital' },
  { name: 'Voltego', bibiId: 'voltego', kategorie: 'digital' },
  // ── Ökostrom-Anbieter ────────────────────────────────────────────────────
  { name: 'LichtBlick', bibiId: 'lichtblick', kategorie: 'oeko' },
  { name: 'Naturstrom', bibiId: 'naturstrom', kategorie: 'oeko' },
  { name: 'Polarstern', bibiId: 'polarstern', kategorie: 'oeko' },
  { name: 'Green Planet Energy', bibiId: 'greenplanet', kategorie: 'oeko' },
  { name: 'EWS Elektrizitätswerke Schönau', bibiId: 'ews-schoenau', kategorie: 'oeko' },
  { name: 'Bürgerwerke', bibiId: 'buergerwerke', kategorie: 'oeko' },
  { name: 'Prokon', bibiId: 'prokon', kategorie: 'oeko' },
  { name: 'NaturEnergie', bibiId: 'naturenergie', kategorie: 'oeko' },
  { name: 'MANN Naturenergie', bibiId: 'mann-naturenergie', kategorie: 'oeko' },
  // ── Discounter ───────────────────────────────────────────────────────────
  { name: 'Stromio', bibiId: 'stromio', kategorie: 'discounter' },
  { name: 'Grünwelt Energie', bibiId: 'gruenwelt', kategorie: 'discounter' },
  { name: 'immergrün!', bibiId: 'immergruen', kategorie: 'discounter' },
  { name: 'ExtraEnergie', bibiId: 'extraenergie', kategorie: 'discounter' },
  { name: 'LogoEnergie', bibiId: 'logoenergie', kategorie: 'discounter' },
  { name: 'sparstrom (365 AG)', bibiId: 'sparstrom', kategorie: 'discounter' },
  { name: 'primastrom', bibiId: 'primastrom', kategorie: 'discounter' },
  { name: 'voxenergie', bibiId: 'voxenergie', kategorie: 'discounter' },
  { name: 'Montana Energie', bibiId: 'montana', kategorie: 'discounter' },
  { name: 'FUXX Die Sparenergie', bibiId: 'fuxx', kategorie: 'discounter' },
  { name: 'e.optimum', bibiId: 'eoptimum', kategorie: 'discounter' },
  // ── Stadtwerke & Regionalversorger ───────────────────────────────────────
  { name: 'RheinEnergie', bibiId: 'rheinenergie', kategorie: 'stadtwerk' },
  { name: 'SWM Stadtwerke München (M-Strom)', bibiId: 'swm', kategorie: 'stadtwerk' },
  { name: 'Mainova', bibiId: 'mainova', kategorie: 'stadtwerk' },
  { name: 'enercity', bibiId: 'enercity', kategorie: 'stadtwerk' },
  { name: 'N-ERGIE', bibiId: 'nergie', kategorie: 'stadtwerk' },
  { name: 'badenova', bibiId: 'badenova', kategorie: 'stadtwerk' },
  { name: 'ENTEGA', bibiId: 'entega', kategorie: 'stadtwerk' },
  { name: 'Süwag', bibiId: 'suewag', kategorie: 'stadtwerk' },
  { name: 'enviaM', bibiId: 'enviam', kategorie: 'stadtwerk' },
  { name: 'evm Energieversorgung Mittelrhein', bibiId: 'evm-koblenz', kategorie: 'stadtwerk' },
  { name: 'Pfalzwerke', bibiId: 'pfalzwerke', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Düsseldorf', bibiId: 'swd-duesseldorf', kategorie: 'stadtwerk' },
  { name: 'DEW21 Dortmund', bibiId: 'dew21', kategorie: 'stadtwerk' },
  { name: 'STAWAG Aachen', bibiId: 'stawag-aachen', kategorie: 'stadtwerk' },
  { name: 'WSW Wuppertaler Stadtwerke', bibiId: 'wsw-wuppertal', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Bochum', bibiId: 'swb-bochum', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Essen', bibiId: 'sw-essen', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Duisburg', bibiId: 'sw-duisburg', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Bielefeld', bibiId: 'sw-bielefeld', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Bonn (SWB Energie und Wasser)', bibiId: 'swb-bonn', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Münster', bibiId: 'sw-muenster', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Ahaus', bibiId: 'sw-ahaus', kategorie: 'stadtwerk' },
  { name: 'SWK Stadtwerke Krefeld', bibiId: 'swk-krefeld', kategorie: 'stadtwerk' },
  { name: 'GELSENWASSER (Erenja)', bibiId: 'gelsenwasser', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Bocholt', bibiId: 'sw-bocholt', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Borken', bibiId: 'sw-borken', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Gronau', bibiId: 'sw-gronau', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Coesfeld', bibiId: 'sw-coesfeld', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Rheine', bibiId: 'sw-rheine', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Dülmen', bibiId: 'sw-duelmen', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Gütersloh', bibiId: 'sw-guetersloh', kategorie: 'stadtwerk' },
  { name: 'swb Bremen', bibiId: 'swb-bremen', kategorie: 'stadtwerk' },
  { name: 'Hamburger Energiewerke', bibiId: 'hamburg-energiewerke', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Kiel', bibiId: 'sw-kiel', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Flensburg', bibiId: 'sw-flensburg', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Osnabrück', bibiId: 'sw-osnabrueck', kategorie: 'stadtwerk' },
  { name: 'BS|ENERGY Braunschweig', bibiId: 'bs-energy', kategorie: 'stadtwerk' },
  { name: 'Avacon', bibiId: 'avacon', kategorie: 'stadtwerk' },
  { name: 'GASAG', bibiId: 'gasag', kategorie: 'stadtwerk' },
  { name: 'Berliner Stadtwerke', bibiId: 'berliner-stadtwerke', kategorie: 'stadtwerk' },
  { name: 'EWP Energie und Wasser Potsdam', bibiId: 'ewp-potsdam', kategorie: 'stadtwerk' },
  { name: 'SachsenEnergie', bibiId: 'sachsenenergie', kategorie: 'stadtwerk' },
  { name: 'eins energie in sachsen', bibiId: 'eins-energie', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Leipzig', bibiId: 'sw-leipzig', kategorie: 'stadtwerk' },
  { name: 'TEAG Thüringer Energie', bibiId: 'teag', kategorie: 'stadtwerk' },
  { name: 'EVH Energieversorgung Halle', bibiId: 'evh-halle', kategorie: 'stadtwerk' },
  { name: 'Städtische Werke Magdeburg', bibiId: 'sw-magdeburg', kategorie: 'stadtwerk' },
  { name: 'WEMAG', bibiId: 'wemag', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Rostock', bibiId: 'swrag-rostock', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Augsburg', bibiId: 'sw-augsburg', kategorie: 'stadtwerk' },
  { name: 'REWAG Regensburg', bibiId: 'rewag-regensburg', kategorie: 'stadtwerk' },
  { name: 'WVV Würzburg', bibiId: 'wvv-wuerzburg', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Ingolstadt', bibiId: 'sw-ingolstadt', kategorie: 'stadtwerk' },
  { name: 'Erlanger Stadtwerke', bibiId: 'estw-erlangen', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Karlsruhe', bibiId: 'sw-karlsruhe', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Heidelberg', bibiId: 'sw-heidelberg', kategorie: 'stadtwerk' },
  { name: 'SWU Stadtwerke Ulm/Neu-Ulm', bibiId: 'swu-ulm', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Stuttgart', bibiId: 'sw-stuttgart', kategorie: 'stadtwerk' },
  { name: 'Städtische Werke Kassel', bibiId: 'staedtische-werke-kassel', kategorie: 'stadtwerk' },
  { name: 'ESWE Versorgung Wiesbaden', bibiId: 'eswe-wiesbaden', kategorie: 'stadtwerk' },
  { name: 'Mainzer Stadtwerke', bibiId: 'mainzer-stadtwerke', kategorie: 'stadtwerk' },
  { name: 'SWT Stadtwerke Trier', bibiId: 'swt-trier', kategorie: 'stadtwerk' },
  { name: 'energis', bibiId: 'energis-saar', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Saarbrücken', bibiId: 'sw-saarbruecken', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Neuss', bibiId: 'sw-neuss', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Solingen', bibiId: 'sw-solingen', kategorie: 'stadtwerk' },
  { name: 'ENNI Energie & Umwelt Niederrhein', bibiId: 'enni-moers', kategorie: 'stadtwerk' },
  { name: 'evo Energieversorgung Oberhausen', bibiId: 'evo-oberhausen', kategorie: 'stadtwerk' },
  { name: 'Mark-E (ENERVIE)', bibiId: 'mark-e-hagen', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Hamm', bibiId: 'sw-hamm', kategorie: 'stadtwerk' },
  { name: 'Westfalen Weser Energie', bibiId: 'ww-energie', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Herne', bibiId: 'sw-herne', kategorie: 'stadtwerk' },
  { name: 'SVB Siegener Versorgungsbetriebe', bibiId: 'svb-siegen', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Konstanz', bibiId: 'sw-konstanz', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Tübingen', bibiId: 'swtue-tuebingen', kategorie: 'stadtwerk' },
  { name: 'ZEAG Energie Heilbronn', bibiId: 'zeag-heilbronn', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Pforzheim', bibiId: 'sw-pforzheim', kategorie: 'stadtwerk' },
  { name: 'FairEnergie Reutlingen', bibiId: 'fairenergie-reutlingen', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Bamberg', bibiId: 'sw-bamberg', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Bayreuth', bibiId: 'sw-bayreuth', kategorie: 'stadtwerk' },
  { name: 'AÜW Allgäuer Überlandwerk', bibiId: 'auew-kempten', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Rosenheim', bibiId: 'swro-rosenheim', kategorie: 'stadtwerk' },
  { name: 'infra fürth', bibiId: 'infra-fuerth', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Aschaffenburg', bibiId: 'stwab-aschaffenburg', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Lübeck', bibiId: 'sw-luebeck', kategorie: 'stadtwerk' },
  { name: 'SWN Stadtwerke Neumünster', bibiId: 'swn-neumuenster', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Norderstedt', bibiId: 'sw-norderstedt', kategorie: 'stadtwerk' },
  { name: 'LSW Wolfsburg', bibiId: 'lsw-wolfsburg', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Göttingen', bibiId: 'sw-goettingen', kategorie: 'stadtwerk' },
  { name: 'EVI Energieversorgung Hildesheim', bibiId: 'evi-hildesheim', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Cottbus', bibiId: 'sw-cottbus', kategorie: 'stadtwerk' },
  { name: 'SWE Stadtwerke Erfurt', bibiId: 'swe-erfurt', kategorie: 'stadtwerk' },
  // Rhein-Main (ergänzt, nicht in der Bibi-Pflege)
  { name: 'EVO Energieversorgung Offenbach', kategorie: 'stadtwerk' },
  { name: 'Stadtwerke Hanau', kategorie: 'stadtwerk' }
];

/**
 * Verteilnetzbetreiber Strom/Gas — Namen wie auf der Netzrechnung bzw. der
 * Marktlokation. Reine Vorschlagsliste (freeSolo).
 */
export const NETZBETREIBER = [
  'Westnetz',
  'Bayernwerk Netz',
  'E.DIS Netz',
  'Avacon Netz',
  'Netze BW',
  'Stromnetz Berlin',
  'Hamburger Energienetze',
  'SH Netz (Schleswig-Holstein Netz)',
  'EWE NETZ',
  'MITNETZ STROM',
  'MITNETZ GAS',
  'TEN Thüringer Energienetze',
  'WEMAG Netz',
  'Syna',
  'NRM Netzdienste Rhein-Main',
  'e-netz Südhessen',
  'Energienetze Offenbach (ENO)',
  'Energienetze Mittelrhein',
  'Rheinische NETZGesellschaft (RNG)',
  'Netzgesellschaft Düsseldorf',
  'DONETZ Dortmund',
  'Netze Duisburg',
  'Westfalen Weser Netz',
  'enercity Netz',
  'SWM Infrastruktur',
  'N-ERGIE Netz',
  'LEW Verteilnetz',
  'Energienetze Bayern',
  'Pfalzwerke Netz',
  'Mainzer Netze',
  'Stuttgart Netze',
  'Netze ODR',
  'ED Netze',
  'bnNETZE',
  'EAM Netz',
  'SachsenNetze',
  'Netz Leipzig',
  'Netze Magdeburg',
  'NBB Netzgesellschaft Berlin-Brandenburg',
  'Thüga Energienetze'
];

/** Anbieternamen für FeldKatalog typ 'katalog' — deutsch sortiert, ohne Dubletten. */
export const ENERGIEANBIETER_NAMEN = [...new Set(ENERGIEANBIETER.map((a) => a.name))].sort(
  (a, b) => a.localeCompare(b, 'de')
);

/** Netzbetreibernamen für FeldKatalog typ 'katalog' — deutsch sortiert. */
export const NETZBETREIBER_NAMEN = [...new Set(NETZBETREIBER)].sort((a, b) =>
  a.localeCompare(b, 'de')
);
