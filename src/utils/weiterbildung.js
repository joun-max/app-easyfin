export function jahrAus(datum) {
  const match = /^(\d{4})/.exec(String(datum ?? '').trim());
  return match ? Number(match[1]) : null;
}

export function zyklusBezeichner(vonJahr, bisJahr) {
  return vonJahr === bisJahr ? String(vonJahr) : `${vonJahr}-${bisJahr}`;
}


export function buildPermitEducationWindows(permit, aktJahr = new Date().getFullYear()) {
  const permitKey = String(permit?.permitKey ?? '').trim();

  const soll = Number(permit?.continuingEducationHours);
  const cycleYears = Math.max(1, Number(permit?.continuingEducationCycleYears) || 1);

  if (!permitKey || !Number.isFinite(soll) || soll <= 0) {
    return [];
  }

  const issuedYear = jahrAus(permit?.issuedAt) ?? aktJahr;

  // Skip the initial permit period.
  const startYear = issuedYear + cycleYears;

  const records = Array.isArray(permit?.permitRecords) ? permit.permitRecords : [];

  // Flatten yearly records into individual evidence entries.
  const evidenceRecords = records.flatMap((record) => {
    const evidence = Array.isArray(record?.evidence) ? record.evidence : [];

    return evidence.map((item) => ({
      ...item,
      year: Number(record.year),
      recordId: record._id
    }));
  });

  const windows = [];

  for (let vonJahr = startYear; vonJahr <= aktJahr + cycleYears - 1; vonJahr += cycleYears) {
    const bisJahr = vonJahr + cycleYears - 1;
    const zyklus = zyklusBezeichner(vonJahr, bisJahr);

    const passende = evidenceRecords.filter((record) => {
      // Evidence must belong to this exact permit.
      if (String(record.permitKey ?? '').trim() !== permitKey) {
        return false;
      }

      const recordYear = jahrAus(record.date) ?? jahrAus(record.year);

      if (recordYear === null || recordYear < vonJahr || recordYear > bisJahr) {
        return false;
      }

      // If a cycle is stored, require an exact match.
      if (record.cycle) {
        return record.cycle === zyklus;
      }

      // Legacy evidence without a cycle is matched by date/year.
      return true;
    });

    const ist = passende.reduce((total, record) => total + (Number(record.hours) || 0), 0);

    windows.push({
      erlaubnisKey: permitKey,
      zyklus,
      vonJahr,
      bisJahr,
      soll,
      ist,
      erfuellt: ist >= soll,
      laufend: aktJahr >= vonJahr && aktJahr <= bisJahr,
      zukuenftig: vonJahr > aktJahr,

      // Useful for LinearProgress.
      fortschritt: Math.min(100, Math.round((ist / soll) * 100)),

      nachweise: passende.map((record) => ({
        _id: record._id,
        titel: record.title ?? '',
        datum: record.date ?? '',
        stunden: Number(record.hours) || 0,
        anbieter: record.provider ?? '',
        s3Key: record.s3Key ?? '',
        fileName: record.fileName ?? ''
      }))
    });
  }

  return windows;
}

