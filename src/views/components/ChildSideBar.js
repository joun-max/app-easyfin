// ─────────────────────────────────────────────────────────────────────────────
// ChildSideBar — Formular-Hülle der Kind-Erfassung (seit 03.08. INLINE im
// Kinder-Block statt im rechten Drawer).
//
// Martin 04.08.2026: „man kann nur ein Kind erfassen" — deshalb hier zwei
// Härtungen:
//   1. `enableReinitialize`: das Formular übernimmt neue initialValues auch
//      dann, wenn React die Instanz beim zweiten Öffnen wiederverwendet
//      (der Aufrufer setzt zusätzlich einen key, siehe ChildrenBlock.jsx).
//   2. Nach dem Speichern wird das Formular zurückgesetzt, bevor close()
//      läuft — ein erneutes „+ Kinder erfassen" startet garantiert leer.
// Die Liste selbst wird ausschließlich über setChilds() fortgeschrieben
// (append bei Neuanlage, Index-Ersatz beim Bearbeiten) — Datenweg unverändert.
//
// PRO-AKTE (Martin 30.09.2026: „Unterhaltseinkommen oder Unterhaltsverpflichtung
// fehlt außerdem Kindernamen vor und Nachname … müssen wir es in pro
// aufteilen"): Kommt `aendere` an (nur Pro, Haushalt 1), zeigt das Formular
// Vorname/Nachname getrennt und die Auswahl „Unterhalt: kein / Einkommen /
// Verpflichtung". Beim Speichern:
//   · Klassik-Feld `name` = „Vorname Nachname" (führend für EP2, unverändert
//     EIN Feld), Vor-/Nachname + kindId → proAnalyse.einkommen.kinderZusatz[i],
//   · Unterhaltseinkommen → Klassik-Felder ismaintenance/maintenance (Pfad wie
//     bisher), Unterhaltsverpflichtung → verknüpfter Eintrag in
//     proAnalyse.ausgaben.unterhaltsverpflichtungen (ohne Dubletten).
// Die gesamte Logik liegt rein in kindErfassung.js (test:kinderfassung).
// ─────────────────────────────────────────────────────────────────────────────
import { useFormik } from 'formik';
import React from 'react';
import * as yup from 'yup';
import ChildrenForm from './forms/ChildrenForm';
import { IconButton, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';
import { useAuth } from '@/hooks/useAuth';
import {
  KG_BEAMTER,
  KG_STANDARD,
  istBeamtenKindergeld
} from '@/pro/native/module/income-calculators/IncomeCalculation';
import {
  KIND_ZUSATZ_PFAD,
  UNTERHALT_PFAD,
  formularStartwerte,
  kindAusFormular,
  kindSpeichernPro
} from '@/pro/native/module/income-calculators/ChildRegistration';

const INITIAL_STATE = {
  name: '',
  dateOfBirth: '',
  childBenefit: '',
  ismaintenance: '',
  maintenance: '',
  referenceId: ''
};

const kgAn = (k) => k?.childBenefit === true || k?.childBenefit === 'true';

/**
 * Kindergeld-Vorschau für das Erfassungsformular — Beträge AUSSCHLIESSLICH aus
 * dem Rechenkern (KG_STANDARD = 259 €, KG_BEAMTER-Staffel). Der Prototyp zeigte
 * noch 250 €; hier wird nichts hartcodiert.
 */
export function kindergeldVorschau(childs, editChildIndex, beschaeftigung) {
  const liste = Array.isArray(childs) ? childs : [];
  const bearbeitet = editChildIndex !== null && editChildIndex !== undefined;
  const rang = bearbeitet
    ? liste.slice(0, Number(editChildIndex) + 1).filter(kgAn).length || 1
    : liste.filter(kgAn).length + 1;
  const beamter = istBeamtenKindergeld(beschaeftigung);
  const betrag = beamter
    ? rang === 1
      ? KG_BEAMTER.kind1
      : rang === 2
        ? KG_BEAMTER.kind2
        : KG_BEAMTER.kindAb3
    : KG_STANDARD;

  return {
    rang,
    betrag: betrag.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    typ: beamter ? '§ 40 BBesG Familienzuschlag' : '§ 66 EStG Kindergeld',
    hinweis: beamter
      ? 'Bei Beamten: Kindergeld/Familienzuschlag läuft über die Bezüge — Doppelzählung vermeiden.'
      : ''
  };
}

const ChildSideBar = ({ childs, setChilds, close, editChildIndex, aendere }) => {
  const { applicantData } = useAuth();
  const bearbeitet = editChildIndex !== null && editChildIndex !== undefined;
  // Pro-Modus nur mit pfadbasiertem Schreibweg (Pro-Akte, Haushalt 1).
  const pro = typeof aendere === 'function';
  const index = bearbeitet ? Number(editChildIndex) : Array.isArray(childs) ? childs.length : 0;
  const zusatzRoh = applicantData?.proAnalyse?.einkommen?.kinderZusatz;
  const zusatz = Array.isArray(zusatzRoh) ? zusatzRoh : [];
  const verpflichtungenRoh = applicantData?.proAnalyse?.ausgaben?.unterhaltsverpflichtungen;
  const verpflichtungen = Array.isArray(verpflichtungenRoh) ? verpflichtungenRoh : [];

  const schema = pro
    ? yup.object().shape({
        vorname: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
      })
    : yup.object().shape({
        name: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
      });

  // Startwerte: Klassik-Kind + (Pro) Vor-/Nachname-Vorschlag + Unterhalt-Auswahl.
  // Vorschläge werden erst beim Speichern geschrieben.
  const startwerte = React.useMemo(
    () =>
      formularStartwerte({
        kind: bearbeitet ? (childs?.[editChildIndex] ?? INITIAL_STATE) : INITIAL_STATE,
        zusatzEintrag: bearbeitet ? zusatz[index] : null,
        verpflichtungen,
        pro
      }),
    // Bewusst OHNE zusatz/verpflichtungen: ein Neuladen der Akte während der
    // Bearbeitung darf das offene Formular nicht zurücksetzen.
    [bearbeitet, editChildIndex, childs, pro]
  );

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: startwerte,
    validationSchema: schema,
    onSubmit: (values, helfer) => {
      let kind;
      if (pro) {
        const ergebnis = kindSpeichernPro({
          werte: values,
          index,
          kinder: childs,
          zusatz,
          verpflichtungen
        });
        kind = ergebnis.kind;
        aendere(KIND_ZUSATZ_PFAD, ergebnis.zusatz);
        if (ergebnis.verpflichtungenGeaendert) aendere(UNTERHALT_PFAD, ergebnis.verpflichtungen);
      } else {
        kind = kindAusFormular(values, { pro: false });
      }
      setChilds((prevState) => {
        const liste = Array.isArray(prevState) ? prevState : [];
        if (bearbeitet) {
          // Bestehendes Kind an seinem Index ersetzen.
          return liste.map((child, i) => (i === index ? { ...child, ...kind } : child));
        }

        // Neues Kind ANHÄNGEN — die vorhandenen bleiben unangetastet.
        return [...liste, { ...kind }];
      });
      helfer?.resetForm({ values: INITIAL_STATE });
      close();
    }
  });

  const vorschau = kindergeldVorschau(
    childs,
    editChildIndex,
    applicantData?.proAnalyse?.einkommen?.kindergeld?.beschaeftigung
  );

  return (
    <>
      {/* Kopfzeile im EasyFin-Design: 15 px fett, Primärblau-Icon. */}
      <Stack direction="row" alignItems="center" gap={1} mb={2}>
        <Icon
          icon={bearbeitet ? 'tabler:user-edit' : 'tabler:user-plus'}
          width={20}
          color="#0177b3"
        />
        <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)" flex={1}>
          {bearbeitet ? 'Kind bearbeiten' : 'Kind erfassen'}
        </Typography>
        <IconButton size="small" onClick={close} aria-label="Erfassung schließen">
          <Icon icon="tabler:x" width={20} />
        </IconButton>
      </Stack>
      <ChildrenForm formik={formik} kgVorschau={vorschau} pro={pro} onAbbrechen={close} />
    </>
  );
};

export default ChildSideBar;

// import { useFormik } from 'formik';
// import React from 'react';
// import * as yup from 'yup';
// import ChildrenForm from './forms/ChildrenForm';
// import { Box, IconButton, Stack, Typography } from '@mui/material';
// import Translations from '@/layouts/components/Translations';
// import { useAuth } from '@/hooks/useAuth';

// const ChildSideBar = ({ childs, setChilds, close, editChildIndex }) => {
//   const { setApplicantData, applicantData } = useAuth();
//   const initialState = {
//     name: '',
//     dateOfBirth: '',
//     childBenefit: '',
//     ismaintenance: '',
//     maintenance: '',
//     referenceId: ''
//   };

//   const schema = yup.object().shape({
//     name: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
//   });

//   const formik = useFormik({
//     initialValues: editChildIndex || editChildIndex === 0 ? childs[editChildIndex] : initialState,
//     validationSchema: schema,
//     onSubmit: (values) => {
//       setChilds((prevState) => {
//         if (editChildIndex !== null && editChildIndex !== undefined) {
//           // Update the specific child
//           return prevState.map((child, index) =>
//             index === editChildIndex ? { ...child, ...values } : child
//           );
//         } else {
//           // Add a new child
//           return [...prevState, values];
//         }
//       });

//       close();
//     }
//   });

//   return (
//     <>
//       <Stack direction="row" justifyContent="space-between" alignItems={'center'} mb={5}>
//         <Typography as="p" variant="h4">
//           Add kinder
//         </Typography>
//         <Box>
//           <IconButton onClick={close}>
//             <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
//               <g fill="none" fillRule="evenodd">
//                 <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
//                 <path
//                   fill="currentColor"
//                   d="m12 14.122l5.303 5.303a1.5 1.5 0 0 0 2.122-2.122L14.12 12l5.304-5.303a1.5 1.5 0 1 0-2.122-2.121L12 9.879L6.697 4.576a1.5 1.5 0 1 0-2.122 2.12L9.88 12l-5.304 5.304a1.5 1.5 0 1 0 2.122 2.12z"></path>
//               </g>
//             </svg>
//           </IconButton>
//         </Box>
//       </Stack>
//       <ChildrenForm formik={formik} />
//     </>
//   );
// };

// export default ChildSideBar;
// 0
