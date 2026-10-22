
// ─────────────────────────────────────────────────────────────────────────────
// ChildrenBlock — Household child registration for both Classic and Pro files.
//
// Issue 1: Only one child remained in the list.
// mergeArraysWithDiffrences() uses _id as a Map key. Locally registered
// children do not have an _id, so multiple children could collapse into one.
// mergeChildrenWithDiffs() adds a temporary position-based key before merging
// and removes it afterward. The shared helper remains unchanged.
//
// Issue 2: Children were not synchronized between Classic and Pro.
// The original state was initialized only when the component mounted.
// Switching modes could create a new instance with an empty list, which then
// overwrote the existing childCapture data. Synchronization now follows
// applicantData, guards against its own write-back, and protects existing data
// during the initial mount.
//
// The childCapture watcher and the ChildRegEnum discriminator retain their
// existing data contracts.
// ─────────────────────────────────────────────────────────────────────────────
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  IconButton,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';
import ChildSideBar from '@/views/components/ChildSideBar';
import { useAuth } from '@/hooks/useAuth';
import moment from '@/utils/momentWithLocale';
import { mergeArraysWithDiffrences } from '@/utils/hepler';
import { ChildRegEnum } from '@/utils/LoanAppEnums';
import {
  calcKindergeldHaushalt,
  euroDe2,
  kinderVollListe
} from '@/pro/native/module/income-calculators/IncomeCalculation';
import {
  UNTERHALT_PFAD,
  alleKinderEntfernenPro,
  kindEntfernenPro,
  zusatzSchalter
} from '@/pro/native/module/income-calculators/ChildRegistration';


/** Data path for additional child information, shared with KindergeldBlock.jsx. */
const CHILD_EXTRA_DATA_PATH = 'proAnalyse.einkommen.kinderZusatz';

const DIFF_KEYS = ['isDifferent', 'isNew', 'isNewServer', 'thirdPartyData'];

/** Temporary identifier for children without an _id. */
const FALLBACK_ID = '__childPosition';

const removeKeys = (items, keysToRemove) =>
  (Array.isArray(items) ? items : []).map((item) =>
    Object.fromEntries(
      Object.entries(item).filter(([key]) => !keysToRemove.includes(key))
    )
  );

/** Generate the same child-list signature that is written to childCapture. */
const getChildrenSignature = (childrenList) =>
  JSON.stringify(
    Array.isArray(childrenList) && childrenList.length
      ? removeKeys(childrenList, DIFF_KEYS)
      : null
  );

/**
 * Merge locally registered children with imported children without triggering
 * the _id collision in mergeArraysWithDiffrences().
 * Skip merging entirely when no imported children are available.
 */
export function mergeChildrenWithDiffs(localChildren, importedChildren) {
  const localList = Array.isArray(localChildren) ? localChildren : [];
  const importedList = Array.isArray(importedChildren) ? importedChildren : [];

  if (!importedList.length) {
    return localList.map((child) => ({ ...child }));
  }

  const addFallbackIds = (childrenList) =>
    childrenList.map((child, index) =>
      child?._id
        ? child
        : { ...child, _id: `${FALLBACK_ID}-${index}` }
    );

  return mergeArraysWithDiffrences(
    addFallbackIds(localList),
    addFallbackIds(importedList)
  ).map((child) => {
    if (!String(child?._id ?? '').startsWith(FALLBACK_ID)) {
      return child;
    }

    const childWithoutId = { ...child };
    delete childWithoutId._id;

    return childWithoutId;
  });
}

/** Get the Riester child allowance label from its referenceId. */
const getAllowanceText = (item, applicantOneRef, applicantTwoRef) => {
  if (item?.referenceId && item.referenceId === applicantOneRef) {
    return 'AT 1';
  }

  if (item?.referenceId && item.referenceId === applicantTwoRef) {
    return 'AT 2';
  }

  return '–';
};

// The props contract remains unchanged because Classic and Pro provide these
// props. The data-writing mechanism uses setApplicantData.
// eslint-disable-next-line no-unused-vars
// `aendere` is provided only by the Pro file. When available, each child row
// also displays the child-benefit switches, eliminating the duplicate list
// previously displayed in the child-benefit section.
function ChildrenBlock({
  collectData,
  submitForms,
  setSubmitForms,
  aendere,
  haushaltIndex = 0
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { applicantData, setApplicantData, importData } = useAuth();
  const [editingChildIndex, setEditingChildIndex] = useState(null);
  const [children, setChildren] = useState([]);

  const [loading] = useState(false);

  const existingChildren =
    applicantData?.households?.[haushaltIndex]?.childCapture?.children;

  const importedChildren =
    importData?.households?.[haushaltIndex]?.childCapture?.children;

  const savedChildrenSignature = getChildrenSignature(existingChildren);

  const hasChildCaptureType = Boolean(
    applicantData?.households?.[haushaltIndex]?.childCapture?.['@type']
  );

  const applicantOneReferenceId =
    applicantData?.households?.[haushaltIndex]?.applicants?.firstApplicant
      ?.referenceId;

  const applicantTwoReferenceId =
    applicantData?.households?.[haushaltIndex]?.applicants?.secondApplicant
      ?.referenceId;

  // Track the last written signature to prevent feedback loops and track
  // whether the component is still on its initial mount.
  const lastWrittenSignature = useRef(null);
  const isInitialMount = useRef(true);

  // Write changes back only after a genuine user action. Imported and saved
  // records may differ in date normalization or legacy _id values. Automatic
  // write-back could otherwise alternate between the two versions after
  // saving and reloading. Merged results are displayed without being saved
  // until the user adds, edits, or deletes a child, or the discriminator
  // needs its initial migration.
  const userChangedChildren = useRef(false);

  const setChildrenByUser = (valueOrUpdater) => {
    userChangedChildren.current = true;
    setChildren(valueOrUpdater);
  };

  // ── Write path: local children -> applicantData.households[].childCapture ──
  useEffect(() => {
    if (!Array.isArray(children)) return;

    const localSignature = getChildrenSignature(children);

    // (1) Mount protection: the initial empty list must not delete existing
    //     children while the application data is loading.
    if (isInitialMount.current) {
      isInitialMount.current = false;

      if (
        children.length === 0 &&
        savedChildrenSignature !== getChildrenSignature([])
      ) {
        return;
      }
    }

    // (2) Skip the write when the saved and local lists match and the
    //     discriminator is already present.
    if (
      localSignature === savedChildrenSignature &&
      hasChildCaptureType
    ) {
      return;
    }

    // (3) Do not write automatic merge or normalization differences back
    //     unless the discriminator has not been initialized yet.
    if (!userChangedChildren.current && hasChildCaptureType) {
      return;
    }

    userChangedChildren.current = false;

    // EP2 discriminator: an empty list must use KEINE_KINDER rather than
    // VORHANDENE_KINDER with an empty children array. Keep the existing
    // applicantData.households[].childCapture data path unchanged.
    const childCapture = children.length
      ? {
          '@type': ChildRegEnum.VORHANDENE_KINDER,
          children: removeKeys(children, DIFF_KEYS)
        }
      : { '@type': ChildRegEnum.KEINE_KINDER };

    lastWrittenSignature.current = localSignature;

    // The application data may not be loaded yet. Avoid writing until
    // households is available, preventing an error inside the AuthProvider.
    setApplicantData((previousData) =>
      !Array.isArray(previousData?.households)
        ? previousData
        : {
            ...previousData,

            // Update only the selected household's child list.
            // Other households retain their existing children. If another
            // household has no discriminator yet, initialize it to
            // KEINE_KINDER without copying children from the selected household.
            households: previousData.households.map((household, index) =>
              index === haushaltIndex
                ? { ...household, childCapture }
                : household?.childCapture?.['@type']
                  ? household
                  : {
                      ...household,
                      childCapture: {
                        '@type': ChildRegEnum.KEINE_KINDER
                      }
                    }
            )
          }
    );
  }, [children]);

  // ── Read path: applicantData -> local children during loading and
  //    Classic <-> Pro transitions. ──────────────────────────────────────────
  useEffect(() => {
    if (savedChildrenSignature === lastWrittenSignature.current) {
      return; // Ignore our own write-back.
    }

    if (savedChildrenSignature === getChildrenSignature(children)) {
      return; // The contents are already identical.
    }

    setChildren(
      mergeChildrenWithDiffs(existingChildren, importedChildren)
    );
  }, [savedChildrenSignature]);

  useEffect(() => {
    if (
      !applicantData?.households?.[haushaltIndex]?.applicants?.secondApplicant
        ?.referenceId &&
      Array.isArray(children)
    ) {
      setChildrenByUser((previousChildren) => {
        // Without applicant two, no child allowance may reference another
        // applicant. Only 'false' and applicant one's reference are allowed.
        // Wait until applicant one's reference has loaded before making changes.
        if (!applicantOneReferenceId) return previousChildren;

        const hasOutdatedReference = (item) =>
          item?.referenceId &&
          item.referenceId !== 'false' &&
          item.referenceId !== applicantOneReferenceId;

        // Update only when necessary to avoid unnecessary array references
        // and writes.
        if (!previousChildren.some(hasOutdatedReference)) {
          return previousChildren;
        }

        return previousChildren.map((item) =>
          hasOutdatedReference(item)
            ? { ...item, referenceId: 'false' }
            : item
        );
      });
    }
  }, [
    applicantData?.households?.[haushaltIndex]?.applicants?.secondApplicant
      ?.referenceId
  ]);

  const handleSidebarClose = () => {
    setEditingChildIndex(null);
    setIsSidebarOpen(false);
  };

  const handleSidebarOpen = () => {
    setIsSidebarOpen(true);
  };

  const handleEditChild = (childIndex) => {
    setEditingChildIndex(childIndex);
    handleSidebarOpen();
  };

  // Pro-specific additional data: the index-aligned child extras and the
  // maintenance obligations linked to individual children.
  const rawChildExtras = Array.isArray(
    applicantData?.proAnalyse?.einkommen?.kinderZusatz
  )
    ? applicantData.proAnalyse.einkommen.kinderZusatz
    : [];

  const maintenanceObligations =
    applicantData?.proAnalyse?.ausgaben?.unterhaltsverpflichtungen;

  const handleDeleteChild = (childIndex) => {
    setChildrenByUser((previousChildren) =>
      previousChildren.filter((_, index) => index !== childIndex)
    );

    // In Pro, shift the additional data with the remaining children and remove
    // the maintenance obligation linked to the deleted child.
    if (typeof aendere === 'function') {
      const result = kindEntfernenPro({
        index: childIndex,
        zusatz: rawChildExtras,
        verpflichtungen: maintenanceObligations
      });

      aendere(CHILD_EXTRA_DATA_PATH, result.zusatz);

      if (result.verpflichtungenGeaendert) {
        aendere(UNTERHALT_PFAD, result.verpflichtungen);
      }
    }
  };

  const handleClearChildren = () => {
    setChildrenByUser([]);

    if (typeof aendere === 'function') {
      const result = alleKinderEntfernenPro({
        verpflichtungen: maintenanceObligations
      });

      aendere(CHILD_EXTRA_DATA_PATH, result.zusatz);

      if (result.verpflichtungenGeaendert) {
        aendere(UNTERHALT_PFAD, result.verpflichtungen);
      }
    }
  };

  // Child-benefit amounts come from the shared calculation engine.
  const childBenefitEmployment =
    applicantData?.proAnalyse?.einkommen?.kindergeld?.beschaeftigung;

  // Use one complete child list for both display and switches. This combines
  // EP2 child records with Pro-specific additional flags.
  const completeChildrenList = kinderVollListe(
    children,
    applicantData?.proAnalyse?.einkommen?.kinderZusatz
  );

  const childBenefitSummary = calcKindergeldHaushalt(
    completeChildrenList,
    childBenefitEmployment,
    {
      inBezuegenEnthalten:
        applicantData?.proAnalyse?.einkommen?.kindergeld
          ?.inBezuegenEnthalten === true
    }
  );

  /**
   * Child-benefit and household-residence switches for each child.
   *
   * Enabled only in Pro mode, where `aendere` is provided. Write the complete
   * additional-data list to the same path used by KindergeldBlock.setzeZusatz
   * to prevent the two views from overwriting each other.
   */
  const isProMode = typeof aendere === 'function';

  const updateChildExtra = (childIndex, changes) => {
    if (!isProMode) return;

    // Preserve additional fields such as first name, last name, and kindId.
    // Replacing the list with only the four switch fields would lose this data.
    aendere(
      CHILD_EXTRA_DATA_PATH,
      zusatzSchalter(
        rawChildExtras,
        completeChildrenList,
        childIndex,
        changes
      )
    );
  };

  return (
    <>
      {/* The surrounding Pro section already handles collapsing, so this
          component does not introduce another collapsible section. */}
      <Box>
        {!loading && (
          <Box>
            <Stack
              direction="row"
              gap={2}
              justifyContent="space-between"
              alignItems="center"
              sx={children && children.length > 0 ? { mb: 2 } : {}}>
              {!(children && children.length > 0) && (
                <Box>
                  <Typography as="p" fontSize={14} color="var(--ef-text-leise)">
                    Keine Kinder vorhanden
                  </Typography>
                </Box>
              )}

              <Button
                variant="contained"
                startIcon={<Icon icon="tabler:plus" width={18} />}
                onClick={handleSidebarOpen}
                sx={{ textTransform: 'none', fontSize: 14 }}>
                <Translations text="HOUSEHOLD.CAPTURE_CHILDREN" />
              </Button>

              <Box marginLeft="auto">
                {children && children.length > 0 && (
                  <Button
                    variant="outlined"
                    onClick={handleClearChildren}
                    sx={{ textTransform: 'initial', fontSize: 14 }}>
                    <Translations text="HOUSEHOLD.NO_CHILDREN" />
                  </Button>
                )}
              </Box>
            </Stack>

            {/* Inline registration form. The same write path is used as
                before: setChildren -> childCapture. The key creates a fresh
                form when switching between creating and editing a child. */}
            {isSidebarOpen && (
              <Box
                mb={2}
                p={2.5}
                border="1px solid var(--ef-rahmen)"
                borderRadius="6px"
                bgcolor="var(--ef-karte)"
                boxShadow="0 2px 6px rgba(47, 43, 61, 0.10)"
                maxWidth={510}>
                <ChildSideBar
                  key={`child-form-${editingChildIndex ?? 'new'}`}
                  childs={children}
                  setChilds={setChildrenByUser}
                  close={handleSidebarClose}
                  editChildIndex={editingChildIndex}
                  aendere={isProMode ? aendere : undefined}
                />
              </Box>
            )}

            {/* Compact display: one row per child. The left border indicates
                imported-data differences: red for new records and orange
                for differing records. */}
            {children && children.length > 0 && (
              <Box>
                {children.map((child, index) => {
                  const benefitDetail = childBenefitSummary.detail.find(
                    (item) => item.index === index
                  );

                  // Display initials, name, metadata, and status indicators
                  // while preserving the existing data paths and write logic.
                  const birthDate = child?.dateOfBirth
                    ? moment(child.dateOfBirth)
                    : null;

                  const isBirthDateValid = Boolean(
                    birthDate && birthDate.isValid()
                  );

                  const ageInYears = isBirthDateValid
                    ? moment().diff(birthDate, 'years')
                    : null;

                  const initials = String(child?.name ?? '')
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join('');

                  const isChildBenefitEnabled =
                    child?.childBenefit === true ||
                    child?.childBenefit === 'true';

                  const maintenanceAmount =
                    (child?.maintenance || child?.ismaintenance) &&
                    child.ismaintenance !== 'false'
                      ? `${child?.maintenance || 0} €`
                      : null;

                  const riesterAllowance = getAllowanceText(
                    child,
                    applicantOneReferenceId,
                    applicantTwoReferenceId
                  );

                  // Render a status indicator with an icon and readable text.
                  const renderStatusItem = (content, iconName) => (
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap={0.5}
                      whiteSpace="nowrap"
                      flexShrink={0}>
                      <Icon icon={iconName} width={18} color="#0177b3" />
                      <Typography fontSize={14} color="var(--ef-tinte)">
                        {content}
                      </Typography>
                    </Stack>
                  );

                  return (
                    <Stack
                      key={`child-${index}-${child?.name}`}
                      direction="row"
                      alignItems="center"
                      gap={2.5}
                      flexWrap="wrap"
                      px={2}
                      py={1.5}
                      mb={1}
                      bgcolor="var(--ef-karte)"
                      border="1px solid var(--ef-rahmen)"
                      borderRadius="6px"
                      borderLeft={
                        child?.isNew
                          ? '4px solid #f00'
                          : child?.isDifferent
                            ? '4px solid #FF9F43'
                            : '1px solid var(--ef-rahmen)'
                      }>
                      <Box
                        width={38}
                        height={38}
                        borderRadius="4px"
                        bgcolor="var(--ef-flaeche-stark)"
                        color="#0177b3"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize={14}
                        fontWeight={700}
                        flexShrink={0}>
                        {initials || index + 1}
                      </Box>

                      <Box minWidth={150}>
                        <Typography
                          fontSize={15}
                          fontWeight={700}
                          color="var(--ef-tinte)">
                          {child?.name || '—'}
                        </Typography>

                        <Typography
                          fontSize={14}
                          color="var(--ef-text-leise)">
                          {isBirthDateValid
                            ? `* ${birthDate.format('DD.MM.YYYY')}${
                                Number.isFinite(ageInYears)
                                  ? ` · ${ageInYears} J.`
                                  : ''
                              }`
                            : 'Geburtsdatum offen'}
                        </Typography>
                      </Box>

                      {isProMode ? (
                        // Combined view: keep the switches that previously
                        // appeared in the separate child-benefit list.
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={0.5}
                          flexShrink={0}>
                          <FormControlLabel
                            sx={{ mr: 0, ml: 0 }}
                            control={
                              <Checkbox
                                sx={{ p: '6px' }}
                                checked={
                                  !!completeChildrenList[index]?.kindergeld
                                }
                                onChange={(event) =>
                                  updateChildExtra(index, {
                                    kindergeld: event.target.checked
                                  })
                                }
                              />
                            }
                            label={
                              <Typography
                                fontSize={14}
                                color="var(--ef-tinte)">
                                <Translations text="HOUSEHOLD.CILD_BENIFIT" />
                              </Typography>
                            }
                          />

                          <FormControlLabel
                            sx={{ mr: 0, ml: 0 }}
                            control={
                              <Checkbox
                                sx={{ p: '6px' }}
                                checked={
                                  !!completeChildrenList[index]?.wohnhaft
                                }
                                onChange={(event) =>
                                  updateChildExtra(index, {
                                    wohnhaft: event.target.checked
                                  })
                                }
                              />
                            }
                            label={
                              <Typography
                                fontSize={14}
                                color="var(--ef-tinte)">
                                im Haushalt
                              </Typography>
                            }
                          />
                        </Stack>
                      ) : (
                        isChildBenefitEnabled &&
                        renderStatusItem(
                          <Translations text="HOUSEHOLD.CILD_BENIFIT" />,
                          'tabler:circle-check'
                        )
                      )}

                      {maintenanceAmount &&
                        renderStatusItem(
                          <>
                            <Translations text="HOUSEHOLD.MAINTENAINCE_INCOME" />{' '}
                            {maintenanceAmount}
                          </>,
                          'tabler:cash'
                        )}

                      {riesterAllowance !== '–' &&
                        renderStatusItem(
                          `Riester-Zulage ${riesterAllowance}`,
                          'tabler:pig-money'
                        )}

                      <Box ml="auto" textAlign="right" minWidth={110}>
                        {benefitDetail ? (
                          <>
                            <Typography
                              fontSize={14}
                              color="var(--ef-text-leise)">
                              {`${benefitDetail.rang}. Kind · Kindergeld`}
                            </Typography>

                            <Typography
                              fontSize={16.5}
                              fontWeight={800}
                              color={
                                childBenefitSummary.beamter
                                  ? 'warning.dark'
                                  : '#0177b3'
                              }>
                              {/* euroDe2 already includes the euro symbol. */}
                              {euroDe2(benefitDetail.betrag)}
                            </Typography>
                          </>
                        ) : (
                          <Typography
                            fontSize={14}
                            color="var(--ef-text-leise)">
                            Kein Kindergeld
                          </Typography>
                        )}
                      </Box>

                      <Stack direction="row" flexShrink={0}>
                        <Tooltip title="Bearbeiten">
                          <IconButton
                            size="small"
                            onClick={() => handleEditChild(index)}>
                            <Icon icon="tabler:pencil" width={18} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Entfernen">
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteChild(index)}>
                            <Icon
                              icon="tabler:trash"
                              width={18}
                              color="#b91c1c"
                            />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                  );
                })}

                {/* Show the total only when it adds information beyond the
                    individual child row. The calculation engine remains the
                    single source of truth for all displayed amounts. */}
                {childBenefitSummary.detail.length > 0 &&
                  (childBenefitSummary.detail.length > 1 ||
                    childBenefitSummary.beamter ||
                    childBenefitSummary.inBezuegenEnthalten) && (
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      flexWrap="wrap"
                      gap={1}
                      mt={0.5}
                      px={2}
                      py={1.5}
                      borderRadius="6px"
                      border="1px solid var(--ef-rahmen)"
                      bgcolor="var(--ef-flaeche)"
                      color="var(--ef-tinte)">
                      <Box>
                        <Typography fontSize={15} fontWeight={700}>
                          {childBenefitSummary.beamter
                            ? '§ 40 BBesG · Familienzuschlag Kindanteil'
                            : '§ 66 EStG / BKGG · Kindergeld'}
                        </Typography>

                        <Typography
                          fontSize={14}
                          color="var(--ef-text-leise)">
                          {`${childBenefitSummary.detail.length} berechtigte ${
                            childBenefitSummary.detail.length === 1
                              ? 'Kind'
                              : 'Kinder'
                          }${
                            childBenefitSummary.beamter
                              ? ' · Auszahlung über Dienstherrn (nicht Familienkasse)'
                              : ' · Auszahlung über Familienkasse'
                          }`}
                        </Typography>

                        {childBenefitSummary.inBezuegenEnthalten && (
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={0.5}
                            mt={0.5}>
                            <Icon
                              icon="tabler:alert-triangle"
                              width={18}
                              color="#b45309"
                            />

                            <Typography fontSize={14} fontWeight={600}>
                              Bereits in den Bezügen enthalten — in der
                              Haushaltsrechnung nicht zusätzlich angesetzt.
                            </Typography>
                          </Stack>
                        )}
                      </Box>

                      <Box textAlign="right">
                        <Typography
                          fontSize={14}
                          color="var(--ef-text-leise)">
                          Gesamt pro Monat
                        </Typography>

                        <Typography
                          fontSize={18}
                          fontWeight={800}
                          color={
                            childBenefitSummary.beamter
                              ? 'warning.dark'
                              : '#0177b3'
                          }>
                          {euroDe2(childBenefitSummary.bruttoTotal)}
                        </Typography>

                        <Typography
                          fontSize={14}
                          color="var(--ef-text-leise)">
                          {`${euroDe2(
                            childBenefitSummary.bruttoTotal * 12
                          )} / Jahr`}
                        </Typography>
                      </Box>
                    </Stack>
                  )}
              </Box>
            )}
          </Box>
        )}

        {children && children.length > 0 && loading && (
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center">
            <CircularProgress />
          </Stack>
        )}
      </Box>
    </>
  );
}

export default ChildrenBlock;













































// import {
//   Box,
//   Button,
//   CircularProgress,
//   Drawer,
//   Grid,
//   IconButton,
//   Stack,
//   Typography
// } from '@mui/material';
// import React, { useEffect, useState } from 'react';
// import { Icon } from '@iconify/react';
// import ChildrenForm from '../../../../components/forms/ChildrenForm';
// import Translations from '@/layouts/components/Translations';
// import ChildSideBar from '@/views/components/ChildSideBar';
// import { useAuth } from '@/hooks/useAuth';
// import configs from '@/configs/config';
// import moment from '@/utils/momentWithLocale';
// import AccordianComp from '@/views/components/AccordianComp';
// import { mergeArraysWithDiffrences } from '@/utils/hepler';
// import { isArray } from 'lodash';

// function ChildrenBlock({ collectData, submitForms, setSubmitForms }) {
//   const [sideBar, setSideBar] = useState(false);
//   const { applicantData, setApplicantData, importData, submitForm } = useAuth();
//   const [expanded, setExpanded] = React.useState('childPanel1');
//   const [editChild, setEditChild] = useState(null);
//   const [childs, setChilds] = useState([]);

//   const [loading, setLoading] = useState(false);

//   const removeKeys = (arr, keysToRemove) => {
    
//     return arr.map((obj) =>
//       Object.fromEntries(Object.entries(obj).filter(([key]) => !keysToRemove.includes(key)))
//     );
//   };
//   useEffect(() => {
//     if (childs) {
//       // collectData('children', childs);
//       setApplicantData((prevState) => ({
//         ...prevState,
//         households: prevState.households.map((household) => ({
//           ...household,
//           childCapture: {
//             '@type': 'VORHANDENE_KINDER',
//             children: removeKeys(childs, ['isDifferent', 'isNew', 'thirdPartyData'])
//           }
//         }))
//       }));
//     }
//   }, [childs]);

//   useEffect(() => {
//     setChilds(
//       mergeArraysWithDiffrences(
//         applicantData?.households?.['0']?.childCapture?.children,
//         importData?.households?.['0']?.childCapture?.children
//       )
//     );
//   }, []);

//   useEffect(() => {
//     if (
//       !applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId &&
//       Array.isArray(childs)
//     ) {
//       setChilds((prev) => {
//         return prev.map((item) => {
//           if (
//             item.referenceId ===
//             applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId
//           ) {
//             return {
//               ...item,
//               referenceId: 'false'
//             };
//           } else {
//             return item;
//           }
//         });
//       });
//     }
//   }, [applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId]);
//   const handleSideBarClose = () => {
//     setEditChild(null);
//     setSideBar(false);
//   };

//   const handleSideBarOpen = () => {
//     setSideBar(true);
//   };

//   const handleChange = (panel) => (event, newExpanded) => {
//     setExpanded(newExpanded ? panel : false);
//   };

//   const handleEditChild = (i) => {
//     setEditChild(i);
//     handleSideBarOpen();
//   };

//   const handleDeleteChild = (childIndex) => {
//     setChilds((prevState) => prevState.filter((_, index) => index !== childIndex));
//   };

//   const noChildren = (childIndex) => {
//     setChilds([]);
//   };

//   return (
//     <>
//       <AccordianComp
//         expanded={expanded}
//         handleChange={handleChange}
//         id="personen-kontaktdaten"
//         header={
//           <Typography as="h4" fontSize={'15px'} color={'#fff'}>
//             <span style={{ fontWeight: 600 }}>
//               {' '}
//               <Translations text="HOUSEHOLD.CHILDREN" />:
//             </span>{' '}
//             <Typography as="span" color={'#fff'}>
//               <Translations text="HOUSEHOLD.ARE_THERE_CHILD" />
//             </Typography>
//           </Typography>
//         }>
//         {!loading && (
//           <Box sx={{ cursor: 'pointer' }}>
//             <Stack
//               direction="row"
//               gap={2}
//               justifyContent="space-between"
//               alignItems="center"
//               sx={childs && childs.length > 0 ? { mb: 5 } : {}}>
//               {!(childs && childs.length > 0) && (
//                 <Box>
//                   <Typography as="p">Keine Kinder vorhanden</Typography>
//                 </Box>
//               )}

//               <Box
//                 sx={{ display: 'flex', flexDirection: 'row', gap: 2, alignItems: 'center' }}
//                 onClick={() => {
//                   handleSideBarOpen();
//                 }}>
//                 <Box>
//                   <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
//                 </Box>
//                 <Box>
//                   <Typography as="p" color="primary.main">
//                     <Translations text="HOUSEHOLD.CAPTURE_CHILDREN" />
//                   </Typography>
//                 </Box>
//               </Box>
//               <Box marginLeft="auto">
//                 {childs && childs.length > 0 && (
//                   <Button
//                     variant="outlined"
//                     onClick={noChildren}
//                     size="small"
//                     sx={{ textTransform: 'initial' }}>
//                     <Translations text="HOUSEHOLD.NO_CHILDREN" />
//                   </Button>
//                 )}
//               </Box>
//             </Stack>

//             {childs && childs.length > 0 && (
//               <>
//                 {childs.map((item, index) => {
//                   return (
//                     <Grid
//                       key={`child-${index}-${item?.name}`}
//                       container
//                       spacing={2}
//                       sx={{
//                         background: '#fff',
//                         border: item?.isNew
//                           ? '1px solid #f00'
//                           : item?.isDifferent
//                             ? '1px solid #FF9F43'
//                             : '1px solid #ddd',
//                         marginBottom: '18px'
//                       }}>
//                       <Grid item xs={10}>
//                         <Stack
//                           direction="row"
//                           alignItems={'center'}
//                           justifyContent={'space-between'}
//                           flexWrap={'wrap'}
//                           p={2}
//                           mb={2}>
//                           <Box mb={3} mt={3} flexBasis={'20%'}>
//                             <Typography as="label" variant="label1" mb={1}>
//                               <Translations text="HOUSEHOLD.NAME" />
//                             </Typography>
//                             <Typography as="label" variant="label2" mb={1}>
//                               {item?.name}
//                             </Typography>
//                           </Box>
//                           <Box mb={3} mt={3} flexBasis={'15%'}>
//                             <Typography as="label" variant="label1" mb={1}>
//                               <Translations text="HOUSEHOLD.DOB" />
//                             </Typography>
//                             <Typography as="label" variant="label2" mb={1}>
//                               {item?.dateOfBirth
//                                 ? moment(item?.dateOfBirth).format('DD.MM.YYYY')
//                                 : ''}
//                             </Typography>
//                           </Box>
//                           <Box mb={3} mt={3} flexBasis={'15%'}>
//                             <Typography as="label" variant="label1" mb={1}>
//                               <Translations text="HOUSEHOLD.CILD_BENIFIT" />
//                             </Typography>
//                             <Typography as="label" variant="label2" mb={1}>
//                               {item?.childBenefit ? (
//                                 <Translations text="COMMON.YES" />
//                               ) : (
//                                 <Translations text="COMMON.NO" />
//                               )}
//                             </Typography>
//                           </Box>

//                           <Box mb={3} mt={3} flexBasis={'15%'}>
//                             <Typography as="label" variant="label1" mb={1}>
//                               <Translations text="HOUSEHOLD.MAINTENAINCE_INCOME" />
//                             </Typography>
//                             <Typography as="label" variant="label2" mb={1}>
//                               {(item?.maintenance || item?.ismaintenance) &&
//                               item.ismaintenance !== 'false' ? (
//                                 <Translations text="COMMON.YES" />
//                               ) : (
//                                 <Translations text="COMMON.NO_S" />
//                               )}
//                             </Typography>
//                           </Box>
//                           {(item?.maintenance || item?.ismaintenance) &&
//                             item.ismaintenance !== 'false' && (
//                               <Box mb={3} mt={3} flexBasis={'15%'}>
//                                 <Typography as="label" variant="label1" mb={1}>
//                                   <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
//                                 </Typography>
//                                 <Typography as="label" variant="label2" mb={1}>
//                                   {item?.maintenance} €
//                                 </Typography>
//                               </Box>
//                             )}
//                           <Box mb={3} mt={3} flexBasis={'20%'}>
//                             <Typography as="label" variant="label1" mb={1}>
//                               <Translations text="HOUSEHOLD.CHILD_ALLOWNACE" />
//                             </Typography>
//                             <Typography as="label" variant="label2" mb={1}>
//                               {(item?.referenceId === 'false' || !item?.referenceId) && (
//                                 <Translations text="COMMON.NO_S" />
//                               )}
//                               {applicantData.households?.['0'].applicants?.firstApplicant
//                                 ?.referenceId === item?.referenceId && (
//                                 <Translations text="APPLICANT1" />
//                               )}
//                               {applicantData.households?.['0'].applicants?.secondApplicant
//                                 ?.referenceId === item?.referenceId && (
//                                 <Translations text="APPLICANT2" />
//                               )}
//                             </Typography>
//                           </Box>
//                         </Stack>
//                       </Grid>
//                       <Grid item xs={2}>
//                         <Stack direction={'row'} justifyContent={'end'}>
//                           <IconButton onClick={() => handleEditChild(index)}>
//                             <svg
//                               xmlns="http://www.w3.org/2000/svg"
//                               width="1em"
//                               height="1em"
//                               viewBox="0 0 32 32">
//                               <path
//                                 fill="currentColor"
//                                 d="M2 26h28v2H2zM25.4 9c.8-.8.8-2 0-2.8l-3.6-3.6c-.8-.8-2-.8-2.8 0l-15 15V24h6.4zm-5-5L24 7.6l-3 3L17.4 7zM6 22v-3.6l10-10l3.6 3.6l-10 10z"></path>
//                             </svg>
//                           </IconButton>
//                           <IconButton onClick={() => handleDeleteChild(index)}>
//                             <svg
//                               xmlns="http://www.w3.org/2000/svg"
//                               width="1em"
//                               height="1em"
//                               viewBox="0 0 32 32">
//                               <path fill="#ff0000" d="M12 12h2v12h-2zm6 0h2v12h-2z"></path>
//                               <path
//                                 fill="#ff0000"
//                                 d="M4 6v2h2v20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8h2V6zm4 22V8h16v20zm4-26h8v2h-8z"></path>
//                             </svg>
//                           </IconButton>
//                         </Stack>
//                       </Grid>
//                     </Grid>
//                   );
//                 })}
//               </>
//             )}
//           </Box>
//         )}{' '}
//         {childs && childs.length > 0 && loading && (
//           <Stack direction="row" justifyContent="center" alignItems="center">
//             <CircularProgress />
//           </Stack>
//         )}
//       </AccordianComp>
//       {/* <Box mt={2}>
//         <Typography as="h4" fontSize={'15px'}>
//           <span style={{ fontWeight: 600 }}>
//             {' '}
//             <Translations text="HOUSEHOLD.CHILDREN" />:
//           </span>{' '}
//           <Typography as="span">
//             <Translations text="HOUSEHOLD.ARE_THERE_CHILD" />
//           </Typography>
//         </Typography>
//       </Box> */}

//       <Drawer
//         anchor="right"
//         open={sideBar}
//         onClose={handleSideBarClose}
//         sx={{
//           '& .MuiDrawer-paper': { width: { xs: '90%', sm: 400 }, padding: '1rem 1rem 2rem 1rem' }
//         }}>
//         <ChildSideBar
//           childs={childs}
//           setChilds={setChilds}
//           close={handleSideBarClose}
//           editChildIndex={editChild}
//         />
//       </Drawer>
//     </>
//   );
// }

// export default ChildrenBlock;
