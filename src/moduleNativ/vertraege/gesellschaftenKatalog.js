/**
 * ── Gesellschaften-Katalog (Versicherungspartnerliste) ──────────────────────
 *
 * 1:1-Port von easyhypo/lib/gesellschaftenKatalog.ts (Stand 06.08.2026):
 * Banken aus Martins Drive-Wissensordner (je Ordner ein Institut, mit Link zu
 * den Produktinformationen) + gängige Versicherer/Bausparkassen/Banken.
 *
 * In easyhypo hängt hinter GET /api/gesellschaften zusätzlich eine je-Org-
 * Archivierung (GesellschaftArchiv). Die braucht die Vertragsanlage nicht —
 * deshalb hier als statisches Modul, DIREKT importiert von VertragFormular.jsx
 * und VertragDetail.jsx und an anbieterFuerSparte() (produktanbieter.js)
 * übergeben. Damit ist die dort dokumentierte Lücke „Katalog-Parameter immer
 * leer" geschlossen.
 *
 * Eintrag: { name, typ: 'bank'|'versicherer', quelle: 'drive'|'katalog',
 *            driveUrl?, driveId? }
 */

export const GESELLSCHAFTEN = [
  {
    name: 'VR Bank in Thüringen eG (zuvor VR-Bank Westthüringen)',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1axd2T2WDOUGTL5ZkR8bI3w6Ip0SjHz-m',
    driveId: '1axd2T2WDOUGTL5ZkR8bI3w6Ip0SjHz-m'
  },
  {
    name: 'VR TeilhaberBank (zuvor VR-Bank Metropolregion Nürnberg)',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1bjilMRLW-6WLTtHGZQrw_B44buezr1Lx',
    driveId: '1bjilMRLW-6WLTtHGZQrw_B44buezr1Lx'
  },
  {
    name: 'VR Bank Kempten-Oberallgäu eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/16CM9j2VyQiZOEslnw_2QzQeYZelp-pBE',
    driveId: '16CM9j2VyQiZOEslnw_2QzQeYZelp-pBE'
  },
  {
    name: 'Volksbank Westmünsterland eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1jH0f3ZUqQQuebljFl1GV2vYUYMoNaUTn',
    driveId: '1jH0f3ZUqQQuebljFl1GV2vYUYMoNaUTn'
  },
  {
    name: 'Volksbank Göppingen',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/16dTsruDeuUse8VkFSVxhwd-ew9wBCShO',
    driveId: '16dTsruDeuUse8VkFSVxhwd-ew9wBCShO'
  },
  {
    name: 'VR-Bank Neuburg-Rain',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1BYzl4QELB7LTWB_o1XtO60P5FfngoZp6',
    driveId: '1BYzl4QELB7LTWB_o1XtO60P5FfngoZp6'
  },
  {
    name: 'VR-Bank Mittelfranken Mitte eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1njwwtbtEL5xX0B9i5iRK4N2RhEpzqWPp',
    driveId: '1njwwtbtEL5xX0B9i5iRK4N2RhEpzqWPp'
  },
  {
    name: 'VR-Bank Bonn Rhein-Sieg',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1ofJrM5x230gPRhkcuOcK-UYOr8eVYyC8',
    driveId: '1ofJrM5x230gPRhkcuOcK-UYOr8eVYyC8'
  },
  {
    name: 'VR-Bank Memmingen',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/14wOkBmi_cheoTitaezcd59J3vjMGxL9h',
    driveId: '14wOkBmi_cheoTitaezcd59J3vjMGxL9h'
  },
  {
    name: 'VR VerbundBank eG (ehemals Volksbank Lauterbach-Schlitz)',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1etojCv9yRbidWz4NFUPMh1WNFgcbEloo',
    driveId: '1etojCv9yRbidWz4NFUPMh1WNFgcbEloo'
  },
  {
    name: 'VR VerbundBank eG (ehemals VR-Bank HessenLand)',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1S8_lM51O7djyv2gmVsMLOZquo6WRCZPc',
    driveId: '1S8_lM51O7djyv2gmVsMLOZquo6WRCZPc'
  },
  {
    name: 'VR Bank Ostalb',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/12euleCGXs7fU6hlB8sphCPVJufXqUc6w',
    driveId: '12euleCGXs7fU6hlB8sphCPVJufXqUc6w'
  },
  {
    name: 'Volksbank Allgäu-Oberschwaben',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1DP9GihsedhTcZptUljwZ8GcMbLD0hBKm',
    driveId: '1DP9GihsedhTcZptUljwZ8GcMbLD0hBKm'
  },
  {
    name: 'Volksbank Vorpommern eG Stralsund',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1wDi7msRjUEowT4mr0VNvH10kfJs3PZ6H',
    driveId: '1wDi7msRjUEowT4mr0VNvH10kfJs3PZ6H'
  },
  {
    name: 'VR Bank zwischen den Meeren eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1T3bTFoqhHx5I-pOI-NvvOtnhM13l1tMM',
    driveId: '1T3bTFoqhHx5I-pOI-NvvOtnhM13l1tMM'
  },
  {
    name: 'Sparkasse Saarbrücken',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1P7v0zUFQJ0icy354EWfnLEJCrsSzWPxT',
    driveId: '1P7v0zUFQJ0icy354EWfnLEJCrsSzWPxT'
  },
  {
    name: 'VR Bank Westfalen-Lippe eG (in Volksbank Beckum-Lippstadt aufgegangen)',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1N1xSYBigy7xpEklzP1Rw9-_IcLhGQvGN',
    driveId: '1N1xSYBigy7xpEklzP1Rw9-_IcLhGQvGN'
  },
  {
    name: 'Volksbank Löbau-Zittau eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1755vfD8YkqC8wyRsLgIL0kEEsPucGO21',
    driveId: '1755vfD8YkqC8wyRsLgIL0kEEsPucGO21'
  },
  {
    name: 'Sparkasse Bad Tölz-Wolfratshausen',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1uQeTX82uF-7uL4q1-de1cJwXBalUn3nK',
    driveId: '1uQeTX82uF-7uL4q1-de1cJwXBalUn3nK'
  },
  {
    name: 'Sparkasse KölnBonn',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1IIkl67f82P0te3XUdjvGBHEoygq0lAn6',
    driveId: '1IIkl67f82P0te3XUdjvGBHEoygq0lAn6'
  },
  {
    name: 'VR Bank Fulda eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/107WFZSc2R5MTzNqpB-oA1cHvNRYfI8rF',
    driveId: '107WFZSc2R5MTzNqpB-oA1cHvNRYfI8rF'
  },
  {
    name: 'Sparkasse Werra-Meißner',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1dAWaU-1tsFodBkiNJwUGEjZMBIP--qQ2',
    driveId: '1dAWaU-1tsFodBkiNJwUGEjZMBIP--qQ2'
  },
  {
    name: 'Volksbank in Südwestfalen eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1ae3zcsw1ngMErpwweuqTAdjM-s1-sV7v',
    driveId: '1ae3zcsw1ngMErpwweuqTAdjM-s1-sV7v'
  },
  {
    name: 'Volksbank Thüringen Mitte eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1Wa_JX7f8eIIi9qbrcohr6TazegbPqvvf',
    driveId: '1Wa_JX7f8eIIi9qbrcohr6TazegbPqvvf'
  },
  {
    name: 'Volksbank-Raiffeisenbank Glauchau eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1RUFhASVZJE6M-bBmc5nv6PyaoagFT7Oo',
    driveId: '1RUFhASVZJE6M-bBmc5nv6PyaoagFT7Oo'
  },
  {
    name: 'VR Bank Bamberg-Forchheim eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1UrAfJctStm24yrsNdw-Ngvxr-Is40eiq',
    driveId: '1UrAfJctStm24yrsNdw-Ngvxr-Is40eiq'
  },
  {
    name: 'Volksbank am Württemberg eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1mBRCXXCnzPJ7adbEVB_OPnB8E2xv9CoV',
    driveId: '1mBRCXXCnzPJ7adbEVB_OPnB8E2xv9CoV'
  },
  {
    name: 'Volksbank Sauerland eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1OIbxh3TfteFwIdywjuNHK7hPSGqIdsBy',
    driveId: '1OIbxh3TfteFwIdywjuNHK7hPSGqIdsBy'
  },
  {
    name: 'Volksbank Schwarzwald-Donau-Neckar eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1KAtmEeR_-5fG4j7_GPhZ-cyrFXn-ls4p',
    driveId: '1KAtmEeR_-5fG4j7_GPhZ-cyrFXn-ls4p'
  },
  {
    name: 'Raiffeisenbank Oberpfalz Süd eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1JejEOmC9rB8JewiksUmegY3cjlosft_b',
    driveId: '1JejEOmC9rB8JewiksUmegY3cjlosft_b'
  },
  {
    name: 'Sparda-Bank München eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/12LCa6Da-U-ZbxjkJx5_Cg1GSI31uUz4w',
    driveId: '12LCa6Da-U-ZbxjkJx5_Cg1GSI31uUz4w'
  },
  {
    name: 'Sparkasse Märkisch Oderland',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1f8hIMyk0mLCwQxwlcso9qGWD4llxlTWe',
    driveId: '1f8hIMyk0mLCwQxwlcso9qGWD4llxlTWe'
  },
  {
    name: 'Sparda-Bank Nürnberg',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1VRDlBpdM8AYzFUe2Ccq-IPjeCRpaenDI',
    driveId: '1VRDlBpdM8AYzFUe2Ccq-IPjeCRpaenDI'
  },
  {
    name: 'Sparda-Bank Baden-Württemberg',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1DEztSMzedtNgiTwKrgvV2RsIST0qIfQF',
    driveId: '1DEztSMzedtNgiTwKrgvV2RsIST0qIfQF'
  },
  {
    name: 'Volksbank Solling eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1emPZ4MPjtDTa5YonkpintYsq3wZch1FW',
    driveId: '1emPZ4MPjtDTa5YonkpintYsq3wZch1FW'
  },
  {
    name: 'Volksbank Breisgau-Markgräflerland eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1aY8mU1feL8fOVyt-H_gOItjg_ndk030o',
    driveId: '1aY8mU1feL8fOVyt-H_gOItjg_ndk030o'
  },
  {
    name: 'Sparda-Bank Südwest',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1K8v9jleCb0Bydqc9ht9KZzDmlqbRSUS-',
    driveId: '1K8v9jleCb0Bydqc9ht9KZzDmlqbRSUS-'
  },
  {
    name: 'Volksbank Lüneburger Heide eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1yNf2JlxcVYLxSzSyNxe9rrl9G0-u1X4y',
    driveId: '1yNf2JlxcVYLxSzSyNxe9rrl9G0-u1X4y'
  },
  {
    name: 'Wüstenrot (RK)',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1vccPTCAE3SaNtYtEIzqKt4plw9K2Tlv4',
    driveId: '1vccPTCAE3SaNtYtEIzqKt4plw9K2Tlv4'
  },
  {
    name: 'Volksbank Stuttgart',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1xTIHT51DPxZywcvtuVLC1Ih9sTjrmG_k',
    driveId: '1xTIHT51DPxZywcvtuVLC1Ih9sTjrmG_k'
  },
  {
    name: 'Volksbank Rhein-Ruhr',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1h2doeESqJsvUUT-OJbBFgIM6aEgJ5658',
    driveId: '1h2doeESqJsvUUT-OJbBFgIM6aEgJ5658'
  },
  {
    name: 'Wüstenrot Bausparen',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/191xLWG9VeWx7PCHD4QjOC9fjiZXEm_4K',
    driveId: '191xLWG9VeWx7PCHD4QjOC9fjiZXEm_4K'
  },
  {
    name: 'Volksbank Ruhr-Mitte',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1as139oV0JAB18AIt3G4U5SleGKEV1Mup',
    driveId: '1as139oV0JAB18AIt3G4U5SleGKEV1Mup'
  },
  {
    name: 'Volksbank Raiffeisenbank Bayern Mitte eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1krGE_4BcZtbv0IPEVLTe4ZKIrQOZdy1I',
    driveId: '1krGE_4BcZtbv0IPEVLTe4ZKIrQOZdy1I'
  },
  {
    name: 'Volksbank Nordharz eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1jfuEgw_1t-bVep5qhQZaeBU8uLI541Wt',
    driveId: '1jfuEgw_1t-bVep5qhQZaeBU8uLI541Wt'
  },
  {
    name: 'Volksbank Kaiserslautern',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/18cJBgAnByjCwrjO6vyzbkGEFJ9BhXn0q',
    driveId: '18cJBgAnByjCwrjO6vyzbkGEFJ9BhXn0q'
  },
  {
    name: 'Volksbank Raiffeisenbank Dachau eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1J0P3UQRfFwlJRfGAhHl5ciQiYp7F_wa5',
    driveId: '1J0P3UQRfFwlJRfGAhHl5ciQiYp7F_wa5'
  },
  {
    name: 'Volksbank Mittlerer Schwarzwald',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1DSUi2cF396qbbDOQ_sWhyxpERieBeyZs',
    driveId: '1DSUi2cF396qbbDOQ_sWhyxpERieBeyZs'
  },
  {
    name: 'Volksbank Rhein-Lippe eG',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1LO7epgTo5Qmg1y8XFZDgsMey1jDnwJ7Y',
    driveId: '1LO7epgTo5Qmg1y8XFZDgsMey1jDnwJ7Y'
  },
  {
    name: 'Volksbank Mittelhessen',
    typ: 'bank',
    quelle: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1ZFc8fjTONnAwzZBrRuukFdZthzA_BbaB',
    driveId: '1ZFc8fjTONnAwzZBrRuukFdZthzA_BbaB'
  },
  { name: 'Allianz Versicherungs-AG', typ: 'versicherer', quelle: 'katalog' },
  { name: 'AXA Konzern AG', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Debeka', typ: 'versicherer', quelle: 'katalog' },
  { name: 'ERGO Group', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Generali Deutschland', typ: 'versicherer', quelle: 'katalog' },
  { name: 'HUK-COBURG', typ: 'versicherer', quelle: 'katalog' },
  { name: 'R+V Versicherung', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Signal Iduna', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Zurich Gruppe Deutschland', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Concordia Versicherungen', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Continentale Versicherungsverbund', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Gothaer', typ: 'versicherer', quelle: 'katalog' },
  { name: 'HDI Versicherung', typ: 'versicherer', quelle: 'katalog' },
  { name: 'LVM Versicherung', typ: 'versicherer', quelle: 'katalog' },
  { name: 'VHV Gruppe', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Württembergische Versicherung', typ: 'versicherer', quelle: 'katalog' },
  { name: 'ALLCURA Versicherungs-AG', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Allgemeine Rentenanstalt', typ: 'versicherer', quelle: 'katalog' },
  { name: 'uniVersa Krankenversicherung', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Volkswohl Bund', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Die Bayerische', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Nürnberger Versicherung', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Barmenia', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Hallesche', typ: 'versicherer', quelle: 'katalog' },
  { name: 'Alte Leipziger', typ: 'versicherer', quelle: 'katalog' },
  { name: 'ING-DiBa AG', typ: 'bank', quelle: 'katalog' },
  { name: 'Commerzbank AG', typ: 'bank', quelle: 'katalog' },
  { name: 'Deutsche Bank', typ: 'bank', quelle: 'katalog' },
  { name: 'HypoVereinsbank', typ: 'bank', quelle: 'katalog' },
  { name: 'DSL Bank', typ: 'bank', quelle: 'katalog' },
  { name: 'Santander Consumer Bank', typ: 'bank', quelle: 'katalog' },
  { name: 'Degussa Bank', typ: 'bank', quelle: 'katalog' },
  { name: 'PSD Bank', typ: 'bank', quelle: 'katalog' },
  { name: 'apoBank', typ: 'bank', quelle: 'katalog' },
  { name: 'Münchener Hypothekenbank', typ: 'bank', quelle: 'katalog' },
  { name: 'DZ Hyp', typ: 'bank', quelle: 'katalog' },
  { name: 'Allianz Lebensversicherung (Baufi)', typ: 'bank', quelle: 'katalog' },
  { name: 'Schwäbisch Hall', typ: 'bank', quelle: 'katalog' },
  { name: 'BHW Bausparkasse', typ: 'bank', quelle: 'katalog' },
  { name: 'LBS', typ: 'bank', quelle: 'katalog' },
  { name: 'Debeka Bausparkasse', typ: 'bank', quelle: 'katalog' }
];
