// ─────────────────────────────────────────────────────────────────────────────
// Staatsangehörigkeiten für die Pro-Antragstellerspalte (Pro-Parität).
// Original: easybaufi-workflow.html — LAENDER_WELT (Z. 9987), EU_LAENDER
// (Z. 10018) und renderLandSelect() mit den zwei optgroups „Häufig" /
// „Alle Länder" (Z. 10020–10029).
//
// ENTSCHEIDUNG (dokumentierte Annahme): die Original-Akte speichert den
// deutschen KLARNAMEN ('Deutschland'), die native EP2-Struktur dagegen den
// ISO-3166-1-alpha-2-Code (personData.nationality = 'DE'|'AT'|'CH').
// Nativ bleibt der ISO-Code führend — die Liste trägt deshalb {code,name} und
// alle Ableitungen (EU-Freizügigkeit, Aufenthaltsblock) arbeiten auf dem Code.
// 'Weißrussland' aus der Originalliste ist als Alias von 'Belarus' entfallen
// (identischer Code BY); 'Kosovo' (XK, user-assigned) ist ergänzt, weil es in
// der Prio-Liste des Originals steht, in LAENDER_WELT aber fehlte.
// ─────────────────────────────────────────────────────────────────────────────

export const LAENDER = [
  { code: 'AF', name: 'Afghanistan' },
  { code: 'EG', name: 'Ägypten' },
  { code: 'AL', name: 'Albanien' },
  { code: 'DZ', name: 'Algerien' },
  { code: 'AD', name: 'Andorra' },
  { code: 'AO', name: 'Angola' },
  { code: 'AG', name: 'Antigua und Barbuda' },
  { code: 'GQ', name: 'Äquatorialguinea' },
  { code: 'AR', name: 'Argentinien' },
  { code: 'AM', name: 'Armenien' },
  { code: 'AZ', name: 'Aserbaidschan' },
  { code: 'ET', name: 'Äthiopien' },
  { code: 'AU', name: 'Australien' },
  { code: 'BS', name: 'Bahamas' },
  { code: 'BH', name: 'Bahrain' },
  { code: 'BD', name: 'Bangladesch' },
  { code: 'BB', name: 'Barbados' },
  { code: 'BY', name: 'Belarus' },
  { code: 'BE', name: 'Belgien' },
  { code: 'BZ', name: 'Belize' },
  { code: 'BJ', name: 'Benin' },
  { code: 'BT', name: 'Bhutan' },
  { code: 'BO', name: 'Bolivien' },
  { code: 'BA', name: 'Bosnien und Herzegowina' },
  { code: 'BW', name: 'Botswana' },
  { code: 'BR', name: 'Brasilien' },
  { code: 'BN', name: 'Brunei' },
  { code: 'BG', name: 'Bulgarien' },
  { code: 'BF', name: 'Burkina Faso' },
  { code: 'BI', name: 'Burundi' },
  { code: 'CL', name: 'Chile' },
  { code: 'CN', name: 'China' },
  { code: 'CR', name: 'Costa Rica' },
  { code: 'CI', name: "Côte d'Ivoire" },
  { code: 'DK', name: 'Dänemark' },
  { code: 'DE', name: 'Deutschland' },
  { code: 'DM', name: 'Dominica' },
  { code: 'DO', name: 'Dominikanische Republik' },
  { code: 'DJ', name: 'Dschibuti' },
  { code: 'EC', name: 'Ecuador' },
  { code: 'SV', name: 'El Salvador' },
  { code: 'ER', name: 'Eritrea' },
  { code: 'EE', name: 'Estland' },
  { code: 'SZ', name: 'Eswatini' },
  { code: 'FJ', name: 'Fidschi' },
  { code: 'FI', name: 'Finnland' },
  { code: 'FR', name: 'Frankreich' },
  { code: 'GA', name: 'Gabun' },
  { code: 'GM', name: 'Gambia' },
  { code: 'GE', name: 'Georgien' },
  { code: 'GH', name: 'Ghana' },
  { code: 'GD', name: 'Grenada' },
  { code: 'GR', name: 'Griechenland' },
  { code: 'GT', name: 'Guatemala' },
  { code: 'GN', name: 'Guinea' },
  { code: 'GW', name: 'Guinea-Bissau' },
  { code: 'GY', name: 'Guyana' },
  { code: 'HT', name: 'Haiti' },
  { code: 'HN', name: 'Honduras' },
  { code: 'IN', name: 'Indien' },
  { code: 'ID', name: 'Indonesien' },
  { code: 'IQ', name: 'Irak' },
  { code: 'IR', name: 'Iran' },
  { code: 'IE', name: 'Irland' },
  { code: 'IS', name: 'Island' },
  { code: 'IL', name: 'Israel' },
  { code: 'IT', name: 'Italien' },
  { code: 'JM', name: 'Jamaika' },
  { code: 'JP', name: 'Japan' },
  { code: 'YE', name: 'Jemen' },
  { code: 'JO', name: 'Jordanien' },
  { code: 'KH', name: 'Kambodscha' },
  { code: 'CM', name: 'Kamerun' },
  { code: 'CA', name: 'Kanada' },
  { code: 'CV', name: 'Kap Verde' },
  { code: 'KZ', name: 'Kasachstan' },
  { code: 'QA', name: 'Katar' },
  { code: 'KE', name: 'Kenia' },
  { code: 'KG', name: 'Kirgisistan' },
  { code: 'KI', name: 'Kiribati' },
  { code: 'CO', name: 'Kolumbien' },
  { code: 'KM', name: 'Komoren' },
  { code: 'CD', name: 'Kongo (Dem. Rep.)' },
  { code: 'CG', name: 'Kongo (Rep.)' },
  { code: 'XK', name: 'Kosovo' },
  { code: 'HR', name: 'Kroatien' },
  { code: 'CU', name: 'Kuba' },
  { code: 'KW', name: 'Kuwait' },
  { code: 'LA', name: 'Laos' },
  { code: 'LS', name: 'Lesotho' },
  { code: 'LV', name: 'Lettland' },
  { code: 'LB', name: 'Libanon' },
  { code: 'LR', name: 'Liberia' },
  { code: 'LY', name: 'Libyen' },
  { code: 'LI', name: 'Liechtenstein' },
  { code: 'LT', name: 'Litauen' },
  { code: 'LU', name: 'Luxemburg' },
  { code: 'MG', name: 'Madagaskar' },
  { code: 'MW', name: 'Malawi' },
  { code: 'MY', name: 'Malaysia' },
  { code: 'MV', name: 'Malediven' },
  { code: 'ML', name: 'Mali' },
  { code: 'MT', name: 'Malta' },
  { code: 'MA', name: 'Marokko' },
  { code: 'MR', name: 'Mauretanien' },
  { code: 'MU', name: 'Mauritius' },
  { code: 'MX', name: 'Mexiko' },
  { code: 'FM', name: 'Mikronesien' },
  { code: 'MD', name: 'Moldau' },
  { code: 'MC', name: 'Monaco' },
  { code: 'MN', name: 'Mongolei' },
  { code: 'ME', name: 'Montenegro' },
  { code: 'MZ', name: 'Mosambik' },
  { code: 'MM', name: 'Myanmar' },
  { code: 'NA', name: 'Namibia' },
  { code: 'NR', name: 'Nauru' },
  { code: 'NP', name: 'Nepal' },
  { code: 'NZ', name: 'Neuseeland' },
  { code: 'NI', name: 'Nicaragua' },
  { code: 'NL', name: 'Niederlande' },
  { code: 'NE', name: 'Niger' },
  { code: 'NG', name: 'Nigeria' },
  { code: 'KP', name: 'Nordkorea' },
  { code: 'MK', name: 'Nordmazedonien' },
  { code: 'NO', name: 'Norwegen' },
  { code: 'OM', name: 'Oman' },
  { code: 'AT', name: 'Österreich' },
  { code: 'PK', name: 'Pakistan' },
  { code: 'PW', name: 'Palau' },
  { code: 'PA', name: 'Panama' },
  { code: 'PG', name: 'Papua-Neuguinea' },
  { code: 'PY', name: 'Paraguay' },
  { code: 'PE', name: 'Peru' },
  { code: 'PH', name: 'Philippinen' },
  { code: 'PL', name: 'Polen' },
  { code: 'PT', name: 'Portugal' },
  { code: 'RW', name: 'Ruanda' },
  { code: 'RO', name: 'Rumänien' },
  { code: 'RU', name: 'Russland' },
  { code: 'SB', name: 'Salomonen' },
  { code: 'ZM', name: 'Sambia' },
  { code: 'WS', name: 'Samoa' },
  { code: 'SM', name: 'San Marino' },
  { code: 'ST', name: 'São Tomé und Príncipe' },
  { code: 'SA', name: 'Saudi-Arabien' },
  { code: 'SE', name: 'Schweden' },
  { code: 'CH', name: 'Schweiz' },
  { code: 'SN', name: 'Senegal' },
  { code: 'RS', name: 'Serbien' },
  { code: 'SL', name: 'Sierra Leone' },
  { code: 'ZW', name: 'Simbabwe' },
  { code: 'SG', name: 'Singapur' },
  { code: 'SK', name: 'Slowakei' },
  { code: 'SI', name: 'Slowenien' },
  { code: 'SO', name: 'Somalia' },
  { code: 'ES', name: 'Spanien' },
  { code: 'LK', name: 'Sri Lanka' },
  { code: 'KN', name: 'St. Kitts und Nevis' },
  { code: 'LC', name: 'St. Lucia' },
  { code: 'VC', name: 'St. Vincent und die Grenadinen' },
  { code: 'ZA', name: 'Südafrika' },
  { code: 'SD', name: 'Sudan' },
  { code: 'KR', name: 'Südkorea' },
  { code: 'SS', name: 'Südsudan' },
  { code: 'SR', name: 'Suriname' },
  { code: 'SY', name: 'Syrien' },
  { code: 'TJ', name: 'Tadschikistan' },
  { code: 'TZ', name: 'Tansania' },
  { code: 'TH', name: 'Thailand' },
  { code: 'TL', name: 'Timor-Leste' },
  { code: 'TG', name: 'Togo' },
  { code: 'TO', name: 'Tonga' },
  { code: 'TT', name: 'Trinidad und Tobago' },
  { code: 'TD', name: 'Tschad' },
  { code: 'CZ', name: 'Tschechien' },
  { code: 'TN', name: 'Tunesien' },
  { code: 'TR', name: 'Türkei' },
  { code: 'TM', name: 'Turkmenistan' },
  { code: 'TV', name: 'Tuvalu' },
  { code: 'UG', name: 'Uganda' },
  { code: 'UA', name: 'Ukraine' },
  { code: 'HU', name: 'Ungarn' },
  { code: 'UY', name: 'Uruguay' },
  { code: 'UZ', name: 'Usbekistan' },
  { code: 'VU', name: 'Vanuatu' },
  { code: 'VE', name: 'Venezuela' },
  { code: 'AE', name: 'Vereinigte Arabische Emirate' },
  { code: 'US', name: 'Vereinigte Staaten' },
  { code: 'VN', name: 'Vietnam' },
  { code: 'CY', name: 'Zypern' }
];

// Prio-Reihenfolge exakt wie im Original (renderLandSelect, optgroup „Häufig").
export const PRIO_CODES = [
  'DE',
  'TR',
  'PL',
  'RU',
  'IQ',
  'SY',
  'AF',
  'IR',
  'XK',
  'RO',
  'BG',
  'IT',
  'GR',
  'HR',
  'ES',
  'MA',
  'PK'
];

// EU-Länder für die Freizügigkeitsprüfung (EU_LAENDER des Originals, 27 Staaten).
export const EU_CODES = [
  'BE',
  'BG',
  'DK',
  'DE',
  'EE',
  'FI',
  'FR',
  'GR',
  'IE',
  'IT',
  'HR',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'AT',
  'PL',
  'PT',
  'RO',
  'SE',
  'SK',
  'SI',
  'ES',
  'CZ',
  'HU',
  'CY'
];

const NAME_JE_CODE = LAENDER.reduce((akk, l) => {
  akk[l.code] = l.name;

  return akk;
}, {});

export function landName(code) {
  if (!code) return '';

  return NAME_JE_CODE[code] ?? String(code);
}

export function istEuLand(code) {
  return EU_CODES.includes(String(code || ''));
}

export function istDeutschland(code) {
  return String(code || '') === 'DE';
}

// Zwei Gruppen wie die optgroups des Originals: „Häufig" und „Alle Länder"
// (Prio-Länder erscheinen in der zweiten Gruppe bewusst NICHT erneut).
export function laenderGruppen() {
  const prio = PRIO_CODES.map((c) => LAENDER.find((l) => l.code === c)).filter(Boolean);
  const rest = LAENDER.filter((l) => !PRIO_CODES.includes(l.code)).sort((a, b) =>
    a.name.localeCompare(b.name, 'de')
  );

  return [
    { label: 'Häufig', eintraege: prio },
    { label: 'Alle Länder', eintraege: rest }
  ];
}
