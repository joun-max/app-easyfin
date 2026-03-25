import { germanLabels, hasValue } from '@/utils/hepler';
import { Box, Typography } from '@mui/material';
import React from 'react';
import Translations from '@/layouts/components/Translations';
function Review({ data }) {
  return (
    <Box
      className="reviw_box"
      sx={{
        height: '70vh',
        overflow: 'hidden',
        overflowY: 'auto',
        padding: '6px',
        paddingBottom: '1rem'
      }}>
      {renderObject(data)}
    </Box>
  );
}

export default Review;

const renderObject = (obj, level = 0) => {
  // const hasValued = (value) => {
  //   if (Array.isArray(value)) {
  //     return value.length > 0;
  //   } else if (typeof value === 'object' && value !== null) {
  //     return Object.values(value).some(hasValued);
  //   } else {
  //     return value !== null && value !== undefined && value !== '';
  //   }
  // };
  return Object.keys(obj).map((key, index) => {
    if (
      key === 'referenceId' ||
      key === 'referenzId' ||
      key === '@type' ||
      key === 'customerReferIds'
    )
      return false;
    const value = obj[key];
    let germanLabel;
    let parentLabel;
    // Define parent labels
    switch (key) {
      case 'firstApplicant':
        parentLabel = <Translations text="EASYCREDIT.APPLICANT_1" />;
        break;

      case 'secondApplicant':
        parentLabel = <Translations text="EASYCREDIT.APPLICANT_2" />;
        break;

      case 'childCapture':
        parentLabel = <Translations text="EASYCREDIT.CHILD_CAPTURE" />;
        break;

      case 'assets':
        parentLabel = <Translations text="EASYCREDIT.ASSETS" />;
        break;

      case 'income':
        parentLabel = <Translations text="EASYCREDIT.INCOME" />;
        break;

      case 'expense':
        parentLabel = <Translations text="EASYCREDIT.EXPENSE" />;
        break;

      case 'liabilities':
        parentLabel = <Translations text="EASYCREDIT.LIABILITIES" />;
        break;

      case 'existingLoan':
        parentLabel = <Translations text="EASYCREDIT.EXISTING_LOAN" />;
        break;

      case 'additionalInfo':
        parentLabel = <Translations text="EASYCREDIT.ADDITIONAL_INFO" />;
        break;

      case 'immobilie':
        parentLabel = <Translations text="EASYCREDIT.REAL_ESTATE" />;
        break;

      case 'loanListCapture':
        parentLabel = <Translations text="EASYCREDIT.LOAN_LIST_CAPTURE" />;
        break;

      case 'finPurpose':
        parentLabel = <Translations text="EASYCREDIT.FINANCING_PURPOSE" />;
        break;

      case 'unsecuredExternalLoans':
        parentLabel = <Translations text="EASYCREDIT.UNSECURED_EXTERNAL_LOANS" />;
        break;

      case 'financingModules':
        parentLabel = <Translations text="EASYCREDIT.FINANCING_MODULES" />;
        break;

      case 'bankDetails':
        parentLabel = <Translations text="EASYCREDIT.BANK_DETAILS" />;
        break;
    }

    germanLabel = germanLabels[key] || key;

    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      return (
        <React.Fragment key={key}>
          {hasValue(value) && (
            <Typography fontWeight={600} fontStyle="italic" marginTop="8px">
              {parentLabel}
            </Typography>
          )}

          {renderObject(value, level + 1)}
        </React.Fragment>
      );
    } else if (Array.isArray(value)) {
      return value.map((item, index) => (
        <React.Fragment key={index}>
          {/* <Typography  as="code">
            {JSON.stringify(value)}
          </Typography> */}
          {/* <tr>
            <td colSpan={2} style={{ paddingLeft: `${level * 20}px`, fontWeight: 'bold' }}>
              {parentLabel} {index + 1}
            </td>
          </tr> */}
          {renderObject(item, level + 1)}
        </React.Fragment>
      ));
    } else {
      return (
        <>
          {value && (
            <Box
              sx={{
                marginTop: '8px',
                marginLeft: '12px'
              }}>
              <Box>
                <Typography fontWeight={600}>{germanLabel}</Typography>
              </Box>
              <Box>
                <Typography>{value}</Typography>
              </Box>
            </Box>
          )}
        </>
      );
    }
  });
};

// const renderObject = (obj, level = 0) => {
//   const hasValued = (value) => {
//     if (Array.isArray(value)) {
//       return value.length > 0;
//     } else if (typeof value === 'object' && value !== null) {
//       return Object.values(value).some(hasValued);
//     } else {
//       return value !== null && value !== undefined && value !== '';
//     }
//   };

//   return Object.keys(obj).map((key, index) => {
//     if (key === 'referenceId') return null;

//     const value = obj[key];
//     let germanLabel;
//     let parentLabel;

//     // Define parent labels
//     switch (key) {
//       case 'firstApplicant':
//         parentLabel = 'Antragsteller 1';
//         break;
//       case 'secondApplicant':
//         parentLabel = 'Antragsteller 2';
//         break;
//       case 'childCapture':
//         parentLabel = 'Kinder';
//         break;
//       case 'assets':
//         parentLabel = 'Vermögen';
//         break;
//       case 'income':
//         parentLabel = 'Einkommen';
//         break;
//       case 'expense':
//         parentLabel = 'Ausgaben';
//         break;
//       case 'liabilities':
//         parentLabel = 'Verbindlichkeiten';
//         break;
//       case 'existingLoan':
//         parentLabel = 'Darlehen';
//         break;
//       case 'additionalInfo':
//         parentLabel = key;
//         break;
//       case 'immobilie':
//         parentLabel = '';
//         break;
//       case 'loanListCapture':
//         parentLabel = 'Darlehen';
//         break;
//       case 'finPurpose':
//         parentLabel = 'Finanzbedarf';
//         break;
//       case 'unsecuredExternalLoans':
//         parentLabel = 'Ungesicherte externe Darlehen';
//         break;
//       case 'financingModules':
//         parentLabel = 'Finanzierungswunsch';
//         break;
//       case 'bankDetails':
//         parentLabel = 'Bankverbindung';
//         break;
//       default:
//         parentLabel = key;
//     }

//     germanLabel = germanLabels[key] || key;

//     if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
//       if (hasValued(value)) {
//         return (
//           <React.Fragment key={key}>
//             {parentLabel && (
//               <Typography fontWeight={600} fontStyle="italic" marginTop="8px">
//                 {parentLabel}
//               </Typography>
//             )}
//             {renderObject(value, level + 1)}
//           </React.Fragment>
//         );
//       }
//     } else if (Array.isArray(value)) {
//       if (value.length > 0) {
//         return (
//           <React.Fragment key={key}>
//             <Typography fontWeight={600} fontStyle="italic" marginTop="8px">
//               {parentLabel} {index + 1}
//             </Typography>
//             {value.map((item, index) => (
//               <React.Fragment key={index}>{renderObject(item, level + 1)}</React.Fragment>
//             ))}
//           </React.Fragment>
//         );
//       }
//     } else {
//       return (
//         <React.Fragment key={key}>
//           {value && (
//             <Box
//               sx={{
//                 marginTop: '8px',
//                 marginLeft: '4px'
//               }}>
//               <Box>
//                 <Typography fontWeight={600}>{germanLabel}</Typography>
//               </Box>
//               <Box>
//                 <Typography>{value}</Typography>
//               </Box>
//             </Box>
//           )}
//         </React.Fragment>
//       );
//     }

//     return null;
//   });
// };
