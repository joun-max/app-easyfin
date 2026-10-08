import { ERLAUBNIS_KATALOG } from "./erlaubnisKatalog";


/**
 * Get permit catalog entry.
 */
export const getPermitCategory = (permitKey) => {
  return ERLAUBNIS_KATALOG?.[permitKey] || null;
};

/**
 * Build the documents required for one permit.
 *
 * The permit catalog controls which documents are required.
 *
 * @param {string} permitKey
 * @returns {Array}
 */
export const getPermitRequiredDocuments = (permitKey) => {
  const permit = getPermitCategory(permitKey);

  if (!permit) {
    return [];
  }

  const group = `permit_${permitKey}`;

  const groupLabel = `${permit.kurz} - ${permit.label}`;

  const documents = [
    {
      key: `permit_${permitKey}`,

      label: permit.registerPflicht
        ? `Registration proof ${permit.kurz} (IHK)`
        : `Permit certificate ${permit.kurz}`,

      validityMonths: null,

      required: true,
      loading:false,
      group,

      groupLabel
    }
  ];

  /**
   * Professional qualification
   */
  if (permit.sachkunde) {
    documents.push({
      key: `qualification_${permitKey}`,

      label: 'Professional qualification certificate / IHK examination certificate',

      validityMonths: null,
      loading: false,
      required: true,

      group,

      groupLabel
    });
  }

  /**
   * DIHK intermediary register
   */
  if (permit.registerPflicht) {
    documents.push({
      key: `register_${permitKey}`,

      label: 'DIHK intermediary register printout (current)',
      loading: false,
      validityMonths: 6,

      required: false,

      group,

      groupLabel
    });
  }

  /**
   * Professional indemnity insurance
   */
  documents.push({
    key: `insurance_${permitKey}`,

    label: permit.vshPflicht
      ? 'Professional indemnity insurance policy / proof of coverage (required)'
      : 'Professional indemnity insurance policy / proof of coverage (recommended)',

    validityMonths: 12,

    required: Boolean(permit.vshPflicht),
    loading: false,
    group,

    groupLabel
  });

  return documents;
};
