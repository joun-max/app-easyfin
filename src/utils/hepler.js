import moment from '@/utils/momentWithLocale';
import _ from 'lodash';

export const isDate = (d) => d instanceof Date;
export const isEmpty = (o) => Object.keys(o).length === 0;
export const isObject = (o) => o != null && typeof o === 'object';
export const hasOwnProperty = (o, ...args) => Object.prototype.hasOwnProperty.call(o, ...args);
export const isEmptyObject = (o) => isObject(o) && isEmpty(o);
export const isPastDate = (date) => {
  return moment(date).isBefore(moment());
};
export const makeObjectWithoutPrototype = () => Object.create(null);
export const isValidDate = (value) => {
  if (!value) return false; // Ensure the value is not empty or null
  const date = new Date(value);
  return (
    !isNaN(date.getTime()) && // Ensure the date is valid
    value === date.toISOString().split('T')[0] // Ensure the format matches YYYY-MM-DD
  );
};

export const getContrastColor = (hexColor) => {
  // Convert hex to RGB
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  // Return black for light colors and white for dark colors
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
};

export const hasValue = (obj) => {
  if (typeof obj !== 'object' || obj === null) {
    return obj !== undefined && obj !== null && obj !== '';
  }

  if (Array.isArray(obj)) {
    return obj.some(hasValue);
  }

  return Object.values(obj).some((value) => hasValue(value));
};

import LocalServices from '@/services/LocalServices';
import { forIn } from 'lodash';
import {
  ExisitingLoanEnum,
  ExistingImmobilienUseEnum,
  FinancePurposeEnum,
  FinancingModulesEnum,
  ImmobilientypEnum,
  leadEnum
} from './LoanAppEnums';
import Translations from '@/layouts/components/Translations';

export const getChangedValues = (obj1, obj2) => {
  const changedValues = {};

  _.forEach(obj1, (value, key) => {
    if (!_.isEqual(value, obj2[key])) {
      changedValues[key] = obj2[key];
    }
  });

  return changedValues;
};

export const formatAddress = (address = {}) => {
  const { address1 = '', street = '', city = '', zipCode = '', country = '' } = address;
  const houseNo = address?.building;
  const parts = [
    `${street && street.trim()} ${address1 ? address1 : ''}`,
    city && city.trim(),
    country && countries.find((item) => item.code3 === country.trim())?.label,
    zipCode && zipCode.toString()
  ];

  // Filter out any empty or undefined parts
  const filteredParts = parts.filter((part) => part && part.length > 0);

  // Join the parts with a comma and space
  return filteredParts.length > 0 ? filteredParts.join(', ') : '';
};
export const formatAddress2 = (address = {}) => {
  const { address1 = '', street = '', city = '', zipCode = '', country = '' } = address;

  const parts = [
    address1 && address1.trim(),
    street && street.trim(),
    city && city.trim(),
    country && countries.find((item) => item.code === country.trim())?.label,
    zipCode && zipCode.toString()
  ];

  // Filter out any empty or undefined parts
  const filteredParts = parts.filter((part) => part && part.length > 0);

  // Join the parts with a comma and space
  return filteredParts.join(', ');
};

export const getCountryName = (code, type) => {
  if (type === 2) {
    return countries.find((item) => item.code === code)?.label;
  }
  if (type === 3) {
    return countries.find((item) => item.code3 === code)?.label;
  }

  return '-';
};

export const formatPhoneNumber = (phone) => {
  if (!phone) return '';
  let phoneNumber = String(phone);

  // Remove all non-digit characters
  const digitsOnly = String(phoneNumber).replace(/\D/g, '');

  let international;

  if (phoneNumber.startsWith('+49')) {
    international = digitsOnly.slice(2); // remove '+' but keep number
  } else if (digitsOnly.startsWith('0')) {
    international = digitsOnly.slice(1);
  } else if (digitsOnly.startsWith('49')) {
    international = digitsOnly.slice(2);
  } else {
    // Assume it's a German number missing the country code
    international = digitsOnly;
  }

  if (international.length < 9) return phoneNumber; // too short to format

  // Format as +49 - XXX - XX XXX XX
  const part1 = '+49';
  const part2 = international.slice(0, 3); // e.g. 975
  const part3 = international.slice(3, 5); // 48
  const part4 = international.slice(5, 8); // 961
  const part5 = international.slice(8); // 30

  return `${part1} - ${part2} - ${part3} ${part4} ${part5}`;
};

export const groupByType = (array, key) => {
  return array.reduce((result, currentValue) => {
    // Extract the type from the current object
    const type = currentValue[key];
    // Initialize the array if it doesn't exist
    if (!result[type]) {
      result[type] = [];
    }
    // Push the current object to the corresponding array
    result[type].push(currentValue);
    return result;
  }, {}); // Initial value is an empty object
};

export const formatCurrency = (value) => {
  if (value === '' || value === null || value === undefined) return '';

  // Convert to number
  const numberValue =
    typeof value === 'number'
      ? value
      : parseFloat(value.replace(/[^0-9,-]+/g, '').replace(',', '.'));

  if (isNaN(numberValue)) return '';

  // Format as currency
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR'
  }).format(numberValue);
};

export const parseCurrency = (value) => {
  if (typeof value !== 'string') return value;

  // Remove non-numeric characters except for period and comma
  return value.replace(/[^\d,-]/g, '').replace(',', '.');
};

export const finPurposeTypeMap = (key) => {
  switch (key) {
    case FinancePurposeEnum.ANSCHLUSSFINANZIERUNG:
      return <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.REFINANCE" />;
    case FinancePurposeEnum.KAPITALBESCHAFFUNG:
      return <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.CAPITAL_RAISING" />;
    case FinancePurposeEnum.KAUF:
      return <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_AN_EXISTING_PROPERTY" />;
    case FinancePurposeEnum.KAUF_NEUBAU_VOM_BAUTRAEGER:
      return (
        <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_A_NEW_BUILDING_FROM_DEVELOPER" />
      );
    case FinancePurposeEnum.MODERNISIERUNG_UMBAU_ANBAU:
      return <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.MODERNIZATION" />;
    case FinancePurposeEnum.NEUBAU:
      return <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.OWN_CONSTRUCTION_PROJECT" />;
    case 'UMSCHULDUNG':
      return <Translations text="EASYCREDIT.PURPOSE_REFINANCING" />;
    case 'MODERNISIEREN':
      return <Translations text="EASYCREDIT.PURPOSE_MODERNIZATION" />;
    case 'FAHRZEUGKAUF':
      return <Translations text="EASYCREDIT.PURPOSE_VEHICLE_PURCHASE_DISABLED" />;
    case 'FREIE_VERWENDUNG':
      return <Translations text="EASYCREDIT.PURPOSE_FREE_USE" />;
    case 'FAHRZEUGKAUF':
      return <Translations text="EASYCREDIT.PURPOSE_VEHICLE_PURCHASE_DISABLED" />;
    case 'MODERNISIEREN':
      return <Translations text="EASYCREDIT.PURPOSE_MODERNIZATION" />;
    case 'FREIE_VERWENDUNG':
      return <Translations text="EASYCREDIT.PURPOSE_FREE_USE" />;
  }
};

// export const onboardingStepMap = (key) => {
//   s
// }

export const salutation = (item) => {
  switch (item) {
    case 'FRAU':
      return 'Frau';

    case 'HERR':
      return 'Herr';

    case 'DIVERS':
      return 'Divers';

    default:
      return '';
  }
};

export const getLoanTypeName = (type) => {
  if (Object.keys(ExisitingLoanEnum).includes(type)) {
    switch (type) {
      case ExisitingLoanEnum.BESTEHENDES_BAUSPARDARLEHEN:
        return 'Bauspardarlehen';
      case ExisitingLoanEnum.BESTEHENDES_FOERDERDARLEHEN:
        return 'Förderdarlehen';
      case ExisitingLoanEnum.BESTEHENDES_IMMOBILIENDARLEHEN:
        return 'Immobiliendarlehen';
      case ExisitingLoanEnum.BESTEHENDES_PRIVATDARLEHEN:
        return 'Privatdarlehen';
      case ExisitingLoanEnum.BESTEHENDES_SONSTIGES_DARLEHEN:
        return 'Sonstiges Darlehen';
      default:
        break;
    }
  }
};

export const propertyTypeMap = (type) => {
  switch (type) {
    case ImmobilientypEnum.BAUGRUNDSTUECK:
      return <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.BUILDING_GROUND" />;
    case ImmobilientypEnum.DOPPELHAUSHAELFTE:
      return <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.SEMI_DETACHED_HOUSE" />;
    case ImmobilientypEnum.EIGENTUMSWOHNUNG:
      return <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.CONDOMINIUM" />;
    case ImmobilientypEnum.EINFAMILIENHAUS:
      return <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.DETACHED_HOUSE" />;
    case ImmobilientypEnum.IMMOBILIE_OHNE_TYP:
      return <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.PROPERTY_WITHOUT_TYPE" />;
    case ImmobilientypEnum.MEHRFAMILIENHAUS:
      return <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.APARTMENT_BUILDING" />;
    case ImmobilientypEnum.REIHENHAUS:
      return <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.TOWN_HOUSE" />;
    case ImmobilientypEnum.ZWEIFAMILIENHAUS:
      return <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.TWO_FAMILY_HOUSE" />;
  }
};

export const widgetTypeRender = (type) => {
  switch (type) {
    case leadEnum.BAUFISMART:
      return <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.BAUFISMART" />;
    case leadEnum.HAUSKAUF:
      return <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.HOUSE_PURCHASE" />;
    case leadEnum.NEUBAU:
      return <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.NEW_CONSTRUCTION" />;
    case leadEnum.UMSCHULDUNG:
      return <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.REFINANCING" />;
    case leadEnum.PROJECT:
      return <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.SELF_DISCLOSURE" />;
    case leadEnum.EASYCREDIT:
      return <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.EASYCREDIT" />;
    default:
      return 'Unkown';
  }
};

export const BuildingSavingOption = [
  {
    id: 101210,
    label: 'Bausparsumme in €',
    value: 'BAUSPARSUMME'
  },
  {
    id: 101211,
    label: 'Sparrate in €',
    value: 'MONATLICHER_SPARBEITRAG'
  },
  {
    id: 101212,
    label: 'Tilgungsrate in €',
    value: 'TILGUNGSRATE'
  },
  {
    id: 101213,
    label: 'Zuteilungszeitpunkt',
    value: 'ZUTEILUNGSZEITPUNKT'
  },
  {
    id: 101214,
    label: 'Sparbeginn',
    value: 'SPARBEGINN'
  }
];

export const colorCode = {
  UNBEARBEITETER_LEAD: '26 ,131, 203',
  BERATUNG_ANTRAGSTELLER: '227, 58, 58',
  DOKUMENTE_ZUSAMMENSTELLEN: '72, 123, 129',
  LAUFENDER_ANTRAG: '75, 0, 130',
  UNTERSCHRIEBENER_VERTRAG: '241, 157, 3',
  TEILZAHLUNG_PROVISION: '119, 113, 34',
  ERFOLGREICHER_ABSCHLUSS: '241, 34, 241',
  ANTRAG_ERFOLGLOS: '98, 223, 98'
};

export const accountName = () => {
  let nameTitle = LocalServices.getServices('user').name;
  if (nameTitle) {
    let nameArry = nameTitle.split(' ');
    let FirtChar = nameArry[0].charAt(0);
    let lastChar = nameArry[1].charAt(0);

    return `${FirtChar}${lastChar}`;
  }
  return 'E';
};

export const formatDate = (val) => {
  return moment(val).format('DD.MM.YYYY');
};

export const serverDateFormat = (date) => {
  if (date) {
    return moment(date).format('YYYY-MM-DD');
  } else {
    return '';
  }
};

export const dateFormat = (date) => {
  let result = moment(date).fromNow();
  const now = moment();
  const days = now.diff(date, 'days');
  const weeks = now.diff(date, 'weeks');
  const months = now.diff(date, 'months');
  if (days >= 7) {
    if (days <= 13) {
      result = <Translations text="UTILS.A_WEAK_AGO" />;
    } else if (days > 13 && days <= 25) {
      result = (
        <>
          {weeks} <Translations text="UTILS.WEEKS_AGO" />
        </>
      );
    } else if (days > 30) {
      result = (
        <>
          {months} <Translations text="UTILS.MONTH_AGO" />
        </>
      );
    }
  } else {
    if (days === 0) {
      result = <Translations text="UTILS.TODAY" />;
    } else {
      result = (
        <>
          {days} <Translations text="UTILS.DAY_AGO" />
        </>
      );
    }
  }

  return result;
};

// export const getDiffApp = (obj1, obj2, parentKey) => {
//   // obj1 =  Easyfin data ; obj2 = europase data
//   let differences = {};
//   for (let key in obj2) {
//     if (!(key in obj1)) {
//       differences[key] = obj2[key];
//     } else {
//       let val1 = obj1[key];
//       let val2 = obj2[key];

//       if (
//         typeof val1 === 'object' &&
//         val1 !== null &&
//         !Array.isArray(val1) &&
//         typeof val2 === 'object' &&
//         val2 !== null &&
//         !Array.isArray(val2)
//       ) {
//         let subDiff = getDiffApp(val1, val2);
//         if (Object.keys(subDiff).length > 0) {
//           differences[key] = subDiff;
//         }
//       } else if (Array.isArray(val1) && Array.isArray(val2)) {
//         if (
//           val1.every((item) => typeof item === 'object' && item !== null) &&
//           val2.every((item) => typeof item === 'object' && item !== null)
//         ) {
//           if (
//             val1.length !== val2.length ||
//             !val1.every((v, i) => JSON.stringify(v) === JSON.stringify(val2[i]))
//           ) {
//             differences[key] = val2;
//           }
//         } else {
//           if (val1.length !== val2.length || !val1.every((v, i) => v === val2[i])) {
//             differences[key] = val2;
//           }
//         }
//       } else {
//         if (val1 !== val2) {
//           differences[key] = val2;
//         }
//       }
//     }
//   }

//   return differences;
// };

export const getDiffApp = (obj1, obj2, parentKey) => {
  let differences = {};

  for (let key in obj2) {
    if (!(key in obj1)) {
      if (isEmptyObject(obj2[key])) {
        continue; // Skip empty objects
      }
      differences[key] = obj2[key];
    } else {
      let val1 = obj1[key];
      let val2 = obj2[key];

      if (
        typeof val1 === 'object' &&
        val1 !== null &&
        !Array.isArray(val1) &&
        typeof val2 === 'object' &&
        val2 !== null &&
        !Array.isArray(val2)
      ) {
        let subDiff = getDiffApp(val1, val2);
        if (Object.keys(subDiff).length > 0) {
          differences[key] = subDiff;
        }
      } else if (Array.isArray(val1) && Array.isArray(val2)) {
        let arrayDiff = getArrayDiff(val1, val2);
        if (arrayDiff.length > 0) {
          differences[key] = arrayDiff;
        }
      } else {
        if (val1 !== val2) {
          differences[key] = val2;
        }
      }
    }
  }

  return differences;
};
const getArrayDiff = (arr1, arr2) => {
  let differences = [];
  for (let i = 0; i < arr2.length; i++) {
    if (i >= arr1.length) {
      differences.push(arr2[i]);
    } else {
      if (typeof arr1[i] === 'object' && arr1[i] !== null) {
        let subDiff = getDiffApp(arr1[i], arr2[i]);
        if (Object.keys(subDiff).length > 0) {
          differences.push(subDiff);
        }
      } else if (arr1[i] !== arr2[i]) {
        differences.push(arr2[i]);
      }
    }
  }

  return differences;
};

const isEmptyObjectInDiff = (obj) => {
  return typeof obj === 'object' && obj !== null && Object.keys(obj).length === 0;
};

export const removeUndefinedValues = (obj) => {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(removeUndefinedValues);
  }

  const newObj = {};
  for (const key in obj) {
    if (obj[key] !== undefined) {
      newObj[key] = removeUndefinedValues(obj[key]);
    }
  }
  return newObj;
};

export const mergeAndShowDifferences = (arr1 = [], arr2 = []) => {
  const merged = [];

  if (!arr1 && !arr2) return [];
  if (arr2 && arr2.length === 0) return arr1;
  if (arr1 && arr1.length === 0 && arr2) return arr2;

  // Step 1: Create a Map for fast lookup by '_id' from arr1
  const arr1Map = new Map(arr1.map((item) => [item._id, { ...item, source: 'server' }]));

  // Step 2: Iterate over arr2 and compare with arr1 data
  const processedIds = new Set(); // Track IDs that are processed from arr2
  arr2.forEach((itemFromArr2) => {
    const itemFromArr1 = arr1Map.get(itemFromArr2._id);
    processedIds.add(itemFromArr2._id);

    if (itemFromArr1) {
      // Both server and third-party data exist for the same item, show differences
      merged.push({
        _id: itemFromArr2._id,
        serverData: itemFromArr1,
        thirdPartyData: { ...itemFromArr2, source: 'third-party' },
        isDifferent: JSON.stringify(itemFromArr1) !== JSON.stringify(itemFromArr2)
      });
    } else {
      // Item only exists in third-party data
      merged.push({
        _id: itemFromArr2._id,
        thirdPartyData: { ...itemFromArr2, source: 'third-party' },
        isNew: true
      });
    }
  });

  // Step 3: Add items from arr1 that are not in arr2
  arr1.forEach((itemFromArr1) => {
    if (!processedIds.has(itemFromArr1._id)) {
      merged.push({
        _id: itemFromArr1._id,
        serverData: { ...itemFromArr1, source: 'server' },
        isNew: false
      });
    }
  });

  return merged;
};

export const mergeArrayObjects = (arr1 = [], arr2 = []) => {
  const merged = [];
  const maxLength = Math.max(arr1.length, arr2.length);

  // Step 1: Iterate over the larger of the two arrays
  for (let i = 0; i < maxLength; i++) {
    const itemFromArr1 = arr1[i] || {}; // Get item from arr1 or empty object
    const itemFromArr2 = arr2[i] || {}; // Get item from arr2 or empty object

    if (Object.keys(itemFromArr1).length > 0 && Object.keys(itemFromArr2).length > 0) {
      // Both server and third-party data exist for the same index, compare them
      merged.push({
        serverData: { ...itemFromArr1, source: 'server' },
        thirdPartyData: { ...itemFromArr2, source: 'third-party' },
        isDifferent: JSON.stringify(itemFromArr1) !== JSON.stringify(itemFromArr2)
      });
    } else if (Object.keys(itemFromArr1).length > 0 && Object.keys(itemFromArr2).length === 0) {
      // Only server data exists, add it and mark it as new
      merged.push({
        serverData: { ...itemFromArr1, source: 'server' },
        isNewInServer: true
      });
    } else if (Object.keys(itemFromArr1).length === 0 && Object.keys(itemFromArr2).length > 0) {
      // Only third-party data exists
      merged.push({
        thirdPartyData: { ...itemFromArr2, source: 'third-party' },
        isNew: true
      });
    }
  }

  return merged;
};

export const compareObjects = (obj1 = {}, obj2 = {}, a) => {
  // Step 1: Check if both inputs are valid objects
  if (typeof obj1 !== 'object' || obj1 === null || typeof obj2 !== 'object' || obj2 === null) {
    return true; // If either is not a valid object, consider them different
  }

  // Step 2: Combine keys from both objects
  const allKeys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);

  // Step 3: Iterate over all keys to find differences
  for (let key of allKeys) {
    const val1 = obj1[key];
    const val2 = obj2[key];

    // Check if values are objects themselves
    const areObjects =
      typeof val1 === 'object' && val1 !== null && typeof val2 === 'object' && val2 !== null;

    if (areObjects) {
      // Recursive comparison for nested objects
      if (compareObjects(val1, val2)) {
        return true; // Difference found in nested object, return true
      }
    } else if (val1 !== val2) {
      // Direct comparison for non-object values
      return true; // Difference found, return true
    }
  }

  return false; // No differences found
};

export const compareObjectsWithoutID = (obj1 = {}, obj2 = {}, a) => {
  // Step 1: Check if both inputs are valid objects
  if (typeof obj1 !== 'object' || obj1 === null || typeof obj2 !== 'object' || obj2 === null) {
    return true; // If either is not a valid object, consider them different
  }

  // Step 2: Combine keys from both objects
  const allKeys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);

  // Step 3: Iterate over all keys to find differences
  for (let key of allKeys) {
    if (key === '_id') continue; // Ignore `_id` key during comparison

    const val1 = obj1[key];
    const val2 = obj2[key];

    // Check if values are objects themselves
    const areObjects =
      typeof val1 === 'object' && val1 !== null && typeof val2 === 'object' && val2 !== null;

    if (areObjects) {
      // Recursive comparison for nested objects
      if (compareObjects(val1, val2)) {
        return true; // Difference found in nested object, return true
      }
    } else if (val1 !== val2) {
      // Direct comparison for non-object values
      return true; // Difference found, return true
    }
  }

  return false; // No differences found
};

// export const compareArrayOfObjects = (arr1 = [], arr2 = [], a = false) => {
//   // if (!arr1 || arr1.length <= 0) {
//   //   ;

//   //   // Return true if arr1 is empty (considered different if no items to compare)
//   //   return true;
//   // }
//   // Return false if arr2 is null or undefined (nothing to compare against)
//   if (!arr2) {
//     return false;
//   }

//   // Helper function to check if a value is "empty" (empty string or empty object)
//   const isEmptyValue = (value) => {
//     return (
//       value === '' ||
//       (typeof value === 'object' && value !== null && Object.keys(value).length === 0)
//     );
//   };

//   // Helper function to compare two objects recursively
//   const compareObjects = (obj1, obj2) => {
//     if (typeof obj1 !== 'object' || obj1 === null || typeof obj2 !== 'object' || obj2 === null) {
//       return obj1 !== obj2; // Directly compare if not both are objects
//     }

//     const allKeys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);

//     for (let key of allKeys) {
//       const val1 = obj1[key];
//       const val2 = obj2[key];

//       const areObjects =
//         typeof val1 === 'object' && val1 !== null && typeof val2 === 'object' && val2 !== null;

//       if (areObjects) {
//         if (compareObjects(val1, val2)) {
//           return true; // Difference found in nested object
//         }
//       } else if (val1 !== val2 && !(isEmptyValue(val1) && isEmptyValue(val2))) {
//         return true; // Difference found
//       }
//     }
//     return false;
//   };

//   // Step 1: Create a map for arr1 based on '_id'
//   const arr1Map = new Map(arr1.map((item) => [item._id, item]));

//   // Step 2: Iterate over arr2 and compare corresponding objects in arr1Map by '_id'
//   for (let obj2 of arr2) {
//     const obj1 = arr1Map.get(obj2._id) || {}; // Get matching object by '_id' from arr1, or treat as empty object if not found

//     // Check for differences between obj1 and obj2 recursively
//     if (compareObjects(obj1, obj2)) {
//       return true; // Difference found
//     }
//   }

//   return false; // No differences found
// };

export const compareArrayOfObjects = (arr1 = [], arr2 = [], a = false) => {
  if (!arr2) {
    return false; // If arr2 is null or undefined, return false (no comparison possible)
  }

  // Helper function to check if a value is "empty" (empty string or empty object)
  const isEmptyValue = (value) => {
    return (
      value === '' ||
      (typeof value === 'object' && value !== null && Object.keys(value).length === 0)
    );
  };

  // Helper function to compare two objects recursively
  const compareObjects = (obj1, obj2) => {
    if (typeof obj1 !== 'object' || obj1 === null || typeof obj2 !== 'object' || obj2 === null) {
      return obj1 !== obj2; // Directly compare if not both are objects
    }

    const allKeys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);

    for (let key of allKeys) {
      if (key === '_id') continue; // Skip the `_id` field in comparison

      const val1 = obj1[key];
      const val2 = obj2[key];

      const areObjects =
        typeof val1 === 'object' && val1 !== null && typeof val2 === 'object' && val2 !== null;

      if (areObjects) {
        if (compareObjects(val1, val2)) {
          return true; // Difference found in nested object
        }
      } else if (val1 !== val2 && !(isEmptyValue(val1) && isEmptyValue(val2))) {
        return true; // Difference found
      }
    }
    return false;
  };

  // Step 1: Create a map for arr1 based on '_id'
  const arr1Map = new Map(arr1.map((item) => [item._id, item]));

  // Step 2: Iterate over arr2 and compare corresponding objects in arr1Map
  for (let obj2 of arr2) {
    const obj1 = arr1Map.get(obj2._id) || {}; // Get matching object by '_id' from arr1, or treat as empty object if not found

    // Check for differences between obj1 and obj2 recursively
    if (compareObjects(obj1, obj2)) {
      return true; // Difference found
    }
  }

  return false; // No differences found
};

export const compareArraysOfObject2 = (arr1 = [], arr2 = [], aaa) => {
  if (!arr1 || !Array.isArray(arr1)) return true;
  if (!arr2 || !Array.isArray(arr2)) return true;
  if (arr1.length !== arr2.length) return true; // If lengths are different, there's a difference

  for (let i = 0; i < arr1.length; i++) {
    const obj1 = arr1[i];
    // const obj2 = arr2.find((item) => item._id === obj1._id); // If matching _id is not found, there's a difference
    const obj2 = arr2[i];

    // if (!obj2) return true; // If matching _id is not found, there's a difference

    // Compare all properties except _id
    for (const key in obj1) {
      if (obj1.hasOwnProperty(key) && obj2.hasOwnProperty(key)) {
        if (key !== '_id' && obj1[key] !== obj2[key]) {
          return true; // Difference found
        }
      }
    }
  }

  return false; // No difference found
};

export const compareArrays = (arr1 = [], arr2 = []) => {
  // Step 1: Check if both inputs are valid arrays
  if (!Array.isArray(arr1) || !Array.isArray(arr2)) {
    return true; // If either is not a valid array, consider them different
  }

  // Step 2: Check if both arrays have the same length
  if (arr1.length !== arr2.length) {
    return true; // Arrays are different in length
  }

  // Step 3: Compare all corresponding elements
  for (let i = 0; i < arr1.length; i++) {
    if (arr1[i] !== arr2[i]) {
      return true; // Difference found, return true
    }
  }

  return false; // No differences found
};

export const mergeArrays = (server = [], thirdPartyData = []) => {
  const mergedArray = [];

  // Get the maximum length between the two arrays
  const maxLength = Math.max(server.length, thirdPartyData.length);

  for (let i = 0; i < maxLength; i++) {
    const serverValue = server[i] !== undefined ? server[i] : null; // Handle missing server values
    const thirdPartyValue = thirdPartyData[i] !== undefined ? thirdPartyData[i] : null; // Handle missing third-party values

    // Push the comparison result into the merged array
    mergedArray.push({
      server: serverValue,
      thirdPartyData: thirdPartyValue,
      isDifferent: serverValue !== thirdPartyValue
    });
  }

  return mergedArray;
};

// FUNCTION BASED OF _IDS
export const mergeArraysWithDiffrences = (serverData = [], thirdPartyData = []) => {
  const mergedData = [];
  const serverMap = new Map(serverData?.map((item) => [item._id, item]));

  // Process thirdPartyData
  thirdPartyData.forEach((thirdPartyItem) => {
    const serverItem = serverMap.get(thirdPartyItem._id);
    let isDifferent = false;

    if (serverItem) {
      // Normalize date format for comparison
      const normalizedServerItem = {
        ...serverItem,
        dateOfBirth: moment(serverItem.dateOfBirth).format('YYYY-MM-DD')
      };

      const normalizedThirdPartyItem = {
        ...thirdPartyItem,
        dateOfBirth: moment(thirdPartyItem.dateOfBirth).format('YYYY-MM-DD')
      };

      // Compare values
      for (const key in normalizedThirdPartyItem) {
        if (key !== '_id' && normalizedThirdPartyItem[key] !== normalizedServerItem[key]) {
          isDifferent = true;
          break;
        }
      }

      // If there's a difference, include both values in the merged output
      mergedData.push({
        isDifferent,
        _id: thirdPartyItem._id,
        ...normalizedServerItem, // Include server item values
        thirdPartyData: normalizedThirdPartyItem // Include third party item values
      });

      serverMap.delete(thirdPartyItem._id); // Remove matched item from serverMap
    } else {
      // If thirdPartyData exists but not in serverData, mark it as isNew
      mergedData.push({
        isNew: true,
        ...thirdPartyItem
      });
    }
  });

  // Remaining items in serverMap are new to thirdPartyData
  serverMap.forEach((serverItem) => {
    mergedData.push({
      isNewServer: true,
      _id: serverItem._id,
      ...serverItem,
      dateOfBirth: moment(serverItem.dateOfBirth).format('YYYY-MM-DD')
    });
  });

  return mergedData;
};

// Helper function to deeply compare objects
function deepCompareValues(serverObj, thirdPartyObj) {
  if (typeof serverObj !== typeof thirdPartyObj) return true; // Types differ, flag difference

  if (typeof thirdPartyObj === 'object' && thirdPartyObj !== null) {
    if (Array.isArray(thirdPartyObj)) {
      if (!Array.isArray(serverObj) || serverObj.length !== thirdPartyObj.length) return true;

      for (let i = 0; i < thirdPartyObj.length; i++) {
        if (deepCompareValues(serverObj[i], thirdPartyObj[i])) return true;
      }
    } else {
      for (const key in thirdPartyObj) {
        if (!(key in serverObj)) {
          return true; // Key is missing on server side
        }
        if (deepCompareValues(serverObj[key], thirdPartyObj[key])) {
          return true; // Recursively compare values
        }
      }
    }
  } else {
    return serverObj !== thirdPartyObj; // Primitive comparison
  }

  return false; // No differences
}

export const mergeImmobileWithDifferences = (serverData = [], thirdPartyData = []) => {
  if (serverData.length > 0 && thirdPartyData.length === 0) return serverData;
  const mergedData = [];
  const serverMap = new Map(serverData.map((item) => [item._id, item]));

  // Process thirdPartyData
  thirdPartyData.forEach((thirdPartyItem) => {
    const serverItem = serverMap.get(thirdPartyItem._id);

    if (serverItem) {
      // Check for deep differences
      const isDifferent = thirdPartyItem ? deepCompareValues(serverItem, thirdPartyItem) : false;

      mergedData.push({
        isDifferent,
        _id: thirdPartyItem._id,
        ...serverItem, // Keep server item values
        thirdPartyData: thirdPartyItem // Include third party item values for reference
      });

      serverMap.delete(thirdPartyItem._id); // Remove matched item from serverMap
    } else {
      // If thirdPartyData exists but not in serverData, mark it as isNew
      mergedData.push({
        isNew: true,
        ...thirdPartyItem
      });
    }
  });

  // Remaining items in serverMap are new to thirdPartyData
  serverMap.forEach((serverItem) => {
    mergedData.push({
      isNewServer: true,
      _id: serverItem._id,
      ...serverItem
    });
  });

  return mergedData;
};

export const mergeImmobileObjects = (serverObj = {}, thirdPartyObj = {}) => {
  const excludedKeys = [
    'isDifferent',
    'thirdPartyData',
    'isNew',
    'isNewServer',
    'thirdPartyValue',
    '_id'
  ];
  const mergedObject = {};

  // Function to check if the key should be excluded
  const shouldExcludeKey = (key) => excludedKeys.includes(key);

  // Helper function to deeply clone objects to avoid mutation of originals
  const deepClone = (value) => {
    return typeof value === 'object' && value !== null ? JSON.parse(JSON.stringify(value)) : value;
  };

  // Process each key in thirdPartyObj
  for (const key in thirdPartyObj) {
    if (shouldExcludeKey(key)) continue;

    if (serverObj.hasOwnProperty(key)) {
      const isDifferent = deepCompareValues(serverObj[key], thirdPartyObj[key]);

      // If the values differ, mark as different and copy server and third party values
      mergedObject[key] = isDifferent
        ? { isDifferent, server: deepClone(serverObj[key]), thirdParty: thirdPartyObj[key] }
        : deepClone(serverObj[key]);
    } else {
      // Key exists only in thirdPartyObj, so mark it as new
      mergedObject[key] = { isNew: true, thirdParty: thirdPartyObj[key] };
    }
  }

  // Process remaining keys in serverObj that were not in thirdPartyObj
  for (const key in serverObj) {
    if (!thirdPartyObj.hasOwnProperty(key) && !shouldExcludeKey(key)) {
      // If the value is an object, spread it; otherwise, assign directly
      mergedObject[key] = {
        isNewServer: true,
        ...(typeof serverObj[key] === 'object' && serverObj[key] !== null
          ? deepClone(serverObj[key])
          : { value: serverObj[key] })
      };
    }
  }

  return mergedObject;
};

// Merging without _id consideration
export function mergeArraysWithNestedObject(serverArr, thirdPartyArr) {
  const merged = [];
  const thirdPartyMap = new Map();

  // Create a map for quick lookup of thirdPartyArr items by their `a` value
  thirdPartyArr.forEach((item) => {
    thirdPartyMap.set(item.a, item);
  });

  // Process serverArr
  serverArr.forEach((serverItem) => {
    const matchingThirdPartyItem = thirdPartyMap.get(serverItem.a);
    if (matchingThirdPartyItem) {
      // Check deep equality for nested objects
      if (deepEqual(serverItem, matchingThirdPartyItem)) {
        merged.push(serverItem); // Add as-is if deeply equal
      } else {
        merged.push({
          ...serverItem,
          isDiffrent: true,
          thirdPartyData: matchingThirdPartyItem
        });
      }
      // Remove matched item from thirdPartyMap to process new items later
      thirdPartyMap.delete(serverItem.a);
    } else {
      // If no match in thirdPartyArr, mark as server new
      merged.push({ ...serverItem, isServerNew: true });
    }
  });

  // Process remaining items in thirdPartyArr that are new
  thirdPartyMap.forEach((item) => {
    merged.push({ ...item, isNew: true });
  });

  return merged;
}

export function mergeNestedObjects(serverObj, thirdPartyObj) {
  function deepCompareAndMerge(server, thirdParty) {
    if (Array.isArray(server) && Array.isArray(thirdParty)) {
      // Handle array comparison
      const mergedArray = [];
      const thirdPartyMap = new Map();

      thirdParty.forEach((item) => {
        if (item.corridor) {
          // Use a unique identifier (corridor assumed for hallways)
          thirdPartyMap.set(item.corridor, item);
        }
      });

      server.forEach((serverItem) => {
        const key = serverItem.corridor; // Use the unique key
        const matchingThirdPartyItem = thirdPartyMap.get(key);

        if (matchingThirdPartyItem) {
          mergedArray.push(
            deepEqual(serverItem, matchingThirdPartyItem)
              ? serverItem
              : {
                  ...serverItem,
                  isDifferent: true,
                  thirdPartyData: matchingThirdPartyItem
                }
          );
          thirdPartyMap.delete(key);
        } else {
          mergedArray.push({ ...serverItem, isServerNew: true });
        }
      });

      thirdPartyMap.forEach((item) => {
        mergedArray.push({ ...item, isNew: true });
      });

      return mergedArray;
    } else if (
      typeof server === 'object' &&
      server !== null &&
      typeof thirdParty === 'object' &&
      thirdParty !== null
    ) {
      // Handle nested object comparison
      const mergedObject = {};
      const allKeys = new Set([...Object.keys(server), ...Object.keys(thirdParty)]);

      allKeys.forEach((key) => {
        if (key in server && key in thirdParty) {
          mergedObject[key] = deepCompareAndMerge(server[key], thirdParty[key]);
        } else if (key in server) {
          mergedObject[key] = { ...server[key], isServerNew: true };
        } else if (key in thirdParty) {
          mergedObject[key] = { ...thirdParty[key], isNew: true };
        }
      });

      return mergedObject;
    } else if (server !== thirdParty) {
      // Handle type mismatch or scalar differences
      return {
        value: server,
        thirdPartyData: thirdParty,
        isDifferent: true
      };
    } else {
      // Scalar equality
      return server;
    }
  }

  return deepCompareAndMerge(serverObj, thirdPartyObj);
}

function deepEqual(obj1, obj2) {
  if (obj1 === obj2) return true;
  if (typeof obj1 !== 'object' || typeof obj2 !== 'object' || obj1 === null || obj2 === null) {
    return false;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) return false;

  return keys1.every((key) => deepEqual(obj1[key], obj2[key]));
}

export const euCountry = [
  'DE',
  'FR',
  'NL',
  'GB',
  'BE',
  'BG',
  'DK',
  'EE',
  'FI',
  'GR',
  'IE',
  'IT',
  'HR',
  'LV',
  'LT',
  'LU',
  'MT',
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

export const countries = [
  { code: 'DE', code3: 'DEU', label: 'Deutschland', number: '276' },
  { code: 'FR', code3: 'FRA', label: 'Frankreich', number: '250' },
  { code: 'NL', code3: 'NLD', label: 'Niederlande', number: '528' },
  { code: 'CH', code3: 'CHE', label: 'Schweiz', number: '756' },
  { code: 'TR', code3: 'TUR', label: 'Türkei', number: '792' },
  {
    code: 'GB',
    code3: 'GBR',
    label: 'Großbritannien und Nordirland',
    number: '826'
  },
  { code: 'BE', code3: 'BEL', label: 'Belgien', number: '056' },
  { code: 'BG', code3: 'BGR', label: 'Bulgarien', number: '100' },
  { code: 'DK', code3: 'DNK', label: 'Dänemark', number: '208' },
  { code: 'EE', code3: 'EST', label: 'Estland', number: '233' },
  { code: 'FI', code3: 'FIN', label: 'Finnland', number: '246' },
  { code: 'GR', code3: 'GRC', label: 'Griechenland', number: '300' },
  { code: 'IE', code3: 'IRL', label: 'Irland', number: '372' },
  { code: 'IT', code3: 'ITA', label: 'Italien', number: '380' },
  { code: 'HR', code3: 'HRV', label: 'Kroatien', number: '191' },
  { code: 'LV', code3: 'LVA', label: 'Lettland', number: '428' },
  { code: 'LT', code3: 'LTU', label: 'Litauen', number: '440' },
  { code: 'LU', code3: 'LUX', label: 'Luxemburg', number: '442' },
  { code: 'MT', code3: 'MLT', label: 'Malta', number: '470' },
  { code: 'AT', code3: 'AUT', label: 'Österreich', number: '040' },
  { code: 'PL', code3: 'POL', label: 'Polen', number: '616' },
  { code: 'PT', code3: 'PRT', label: 'Portugal', number: '620' },
  { code: 'RO', code3: 'ROU', label: 'Rumänien', number: '642' },
  { code: 'SE', code3: 'SWE', label: 'Schweden', number: '752' },
  { code: 'SK', code3: 'SVK', label: 'Slowakei', number: '703' },
  { code: 'SI', code3: 'SVN', label: 'Slowenien', number: '705' },
  { code: 'ES', code3: 'ESP', label: 'Spanien', number: '724' },
  { code: 'CZ', code3: 'CZE', label: 'Tschechische Republik', number: '203' },
  { code: 'HU', code3: 'HUN', label: 'Ungarn', number: '348' },
  { code: 'CY', code3: 'CYP', label: 'Zypern', number: '196' },
  { code: 'AD', code3: 'AND', label: 'Andorra', number: '020' },
  { code: 'AF', code3: 'AFG', label: 'Afghanistan', number: '004' },
  { code: 'AL', code3: 'ALB', label: 'Albanien', number: '008' },
  { code: 'DZ', code3: 'DZA', label: 'Algerien', number: '012' },
  { code: 'AS', code3: 'ASM', label: 'Amerikanisch-Samoa', number: '016' },
  { code: 'AO', code3: 'AGO', label: 'Angola', number: '024' },
  { code: 'AI', code3: 'AIA', label: 'Anguilla', number: '660' },
  { code: 'AQ', code3: 'ATA', label: 'Antarktis', number: '010' },
  { code: 'AG', code3: 'ATG', label: 'Antigua und Barbuda', number: '028' },
  { code: 'AR', code3: 'ARG', label: 'Argentinien', number: '032' },
  { code: 'AM', code3: 'ARM', label: 'Armenien', number: '051' },
  { code: 'AW', code3: 'ABW', label: 'Aruba', number: '533' },
  { code: 'AZ', code3: 'AZE', label: 'Aserbaidschan', number: '031' },
  { code: 'AU', code3: 'AUS', label: 'Australien', number: '036' },
  { code: 'BS', code3: 'BHS', label: 'Bahamas', number: '044' },
  { code: 'BH', code3: 'BHR', label: 'Bahrain', number: '048' },
  { code: 'BD', code3: 'BGD', label: 'Bangladesch', number: '050' },
  { code: 'BB', code3: 'BRB', label: 'Barbados', number: '052' },
  { code: 'BY', code3: 'BLR', label: 'Belarus', number: '112' },
  { code: 'BZ', code3: 'BLZ', label: 'Belize', number: '084' },
  { code: 'BJ', code3: 'BEN', label: 'Benin', number: '204' },
  { code: 'BM', code3: 'BMU', label: 'Bermuda', number: '060' },
  { code: 'BT', code3: 'BTN', label: 'Bhutan', number: '064' },
  { code: 'BO', code3: 'BOL', label: 'Bolivien', number: '068' },
  { code: 'BA', code3: 'BIH', label: 'Bosnien und Herzegowina', number: '070' },
  { code: 'BW', code3: 'BWA', label: 'Botsuana', number: '072' },
  { code: 'BV', code3: 'BVT', label: 'Bouvetinsel', number: '074' },
  { code: 'BR', code3: 'BRA', label: 'Brasilien', number: '076' },
  { code: 'IO', code3: 'IOT', label: 'Britisches Territorium im Indischen Ozean', number: '086' },
  { code: 'BN', code3: 'BRN', label: 'Brunei Darussalam', number: '096' },
  { code: 'BF', code3: 'BFA', label: 'Burkina Faso', number: '854' },
  { code: 'BI', code3: 'BDI', label: 'Burundi', number: '108' },
  { code: 'CV', code3: 'CPV', label: 'Cabo Verde', number: '132' },
  { code: 'KY', code3: 'CYM', label: 'Caymaninseln', number: '136' },
  { code: 'CF', code3: 'CAF', label: 'Zentralafrikanische Republik', number: '140' },
  { code: 'TD', code3: 'TCD', label: 'Tschad', number: '148' },
  { code: 'CL', code3: 'CHL', label: 'Chile', number: '152' },
  { code: 'CN', code3: 'CHN', label: 'China', number: '156' },
  { code: 'CX', code3: 'CXR', label: 'Weihnachtsinsel', number: '162' },
  { code: 'CC', code3: 'CCK', label: 'Kokosinseln', number: '166' },
  { code: 'CO', code3: 'COL', label: 'Kolumbien', number: '170' },
  { code: 'KM', code3: 'COM', label: 'Komoren', number: '174' },
  { code: 'CD', code3: 'COD', label: 'Kongo, Demokratische Republik', number: '180' },
  { code: 'CG', code3: 'COG', label: 'Kongo', number: '178' },
  { code: 'CK', code3: 'COK', label: 'Cookinseln', number: '184' },
  { code: 'CR', code3: 'CRI', label: 'Costa Rica', number: '188' },
  { code: 'CI', code3: 'CIV', label: 'Elfenbeinküste', number: '384' },
  { code: 'CU', code3: 'CUB', label: 'Kuba', number: '192' },
  { code: 'CW', code3: 'CUW', label: 'Curaçao', number: '531' },
  { code: 'DJ', code3: 'DJI', label: 'Dschibuti', number: '262' },
  { code: 'DM', code3: 'DMA', label: 'Dominica', number: '212' },
  { code: 'DO', code3: 'DOM', label: 'Dominikanische Republik', number: '214' },
  { code: 'EC', code3: 'ECU', label: 'Ecuador', number: '218' },
  { code: 'EG', code3: 'EGY', label: 'Ägypten', number: '818' },
  { code: 'SV', code3: 'SLV', label: 'El Salvador', number: '222' },
  { code: 'GQ', code3: 'GNQ', label: 'Äquatorialguinea', number: '226' },
  { code: 'ER', code3: 'ERI', label: 'Eritrea', number: '232' },
  { code: 'ET', code3: 'ETH', label: 'Äthiopien', number: '231' },
  { code: 'FK', code3: 'FLK', label: 'Falklandinseln', number: '238' },
  { code: 'FO', code3: 'FRO', label: 'Färöer-Inseln', number: '234' },
  { code: 'FJ', code3: 'FJI', label: 'Fidschi', number: '242' },
  { code: 'GF', code3: 'GUF', label: 'Französisch-Guayana', number: '254' },
  { code: 'PF', code3: 'PYF', label: 'Französisch-Polynesien', number: '258' },
  { code: 'TF', code3: 'ATF', label: 'Französische Süd- und Antarktisgebiete', number: '260' },
  { code: 'GA', code3: 'GAB', label: 'Gabun', number: '266' },
  { code: 'GM', code3: 'GMB', label: 'Gambia', number: '270' },
  { code: 'GE', code3: 'GEO', label: 'Georgien', number: '268' },
  { code: 'GH', code3: 'GHA', label: 'Ghana', number: '288' },
  { code: 'GI', code3: 'GIB', label: 'Gibraltar', number: '292' },
  { code: 'GL', code3: 'GRL', label: 'Grönland', number: '304' },
  { code: 'GD', code3: 'GRD', label: 'Grenada', number: '308' },
  { code: 'GP', code3: 'GLP', label: 'Guadeloupe', number: '312' },
  { code: 'GU', code3: 'GUM', label: 'Guam', number: '316' },
  { code: 'GT', code3: 'GTM', label: 'Guatemala', number: '320' },
  { code: 'GG', code3: 'GGY', label: 'Guernsey', number: '831' },
  { code: 'GN', code3: 'GIN', label: 'Guinea', number: '324' },
  { code: 'GW', code3: 'GNB', label: 'Guinea-Bissau', number: '624' },
  { code: 'GY', code3: 'GUY', label: 'Guyana', number: '328' },
  { code: 'HT', code3: 'HTI', label: 'Haiti', number: '332' },
  { code: 'HM', code3: 'HMD', label: 'Heard und McDonaldinseln', number: '334' },
  { code: 'VA', code3: 'VAT', label: 'Heiliger Stuhl', number: '336' },
  { code: 'HN', code3: 'HND', label: 'Honduras', number: '340' },
  { code: 'HK', code3: 'HKG', label: 'Hongkong', number: '344' },
  { code: 'IS', code3: 'ISL', label: 'Island', number: '352' },
  { code: 'IN', code3: 'IND', label: 'Indien', number: '356' },
  { code: 'ID', code3: 'IDN', label: 'Indonesien', number: '360' },
  { code: 'IR', code3: 'IRN', label: 'Iran', number: '364' },
  { code: 'IQ', code3: 'IRQ', label: 'Irak', number: '368' },
  { code: 'IM', code3: 'IMN', label: 'Isle of Man', number: '833' },
  { code: 'IL', code3: 'ISR', label: 'Israel', number: '376' },
  { code: 'JM', code3: 'JAM', label: 'Jamaika', number: '388' },
  { code: 'JP', code3: 'JPN', label: 'Japan', number: '392' },
  { code: 'JE', code3: 'JEY', label: 'Jersey', number: '832' },
  { code: 'JO', code3: 'JOR', label: 'Jordanien', number: '400' },
  { code: 'KZ', code3: 'KAZ', label: 'Kasachstan', number: '398' },
  { code: 'KE', code3: 'KEN', label: 'Kenia', number: '404' },
  { code: 'KI', code3: 'KIR', label: 'Kiribati', number: '296' },
  { code: 'KP', code3: 'PRK', label: 'Korea, Demokratische Volksrepublik', number: '408' },
  { code: 'KR', code3: 'KOR', label: 'Korea, Republik', number: '410' },
  { code: 'KW', code3: 'KWT', label: 'Kuwait', number: '414' },
  { code: 'KG', code3: 'KGZ', label: 'Kirgisistan', number: '417' },
  { code: 'LA', code3: 'LAO', label: 'Laos', number: '418' },
  { code: 'LB', code3: 'LBN', label: 'Libanon', number: '422' },
  { code: 'LS', code3: 'LSO', label: 'Lesotho', number: '426' },
  { code: 'LR', code3: 'LBR', label: 'Liberia', number: '430' },
  { code: 'LY', code3: 'LBY', label: 'Libyen', number: '434' },
  { code: 'LI', code3: 'LIE', label: 'Liechtenstein', number: '438' },
  { code: 'MO', code3: 'MAC', label: 'Macao', number: '446' },
  { code: 'MG', code3: 'MDG', label: 'Madagaskar', number: '450' },
  { code: 'MW', code3: 'MWI', label: 'Malawi', number: '454' },
  { code: 'MY', code3: 'MYS', label: 'Malaysia', number: '458' },
  { code: 'MV', code3: 'MDV', label: 'Malediven', number: '462' },
  { code: 'ML', code3: 'MLI', label: 'Mali', number: '466' },
  { code: 'MH', code3: 'MHL', label: 'Marshallinseln', number: '584' },
  { code: 'MQ', code3: 'MTQ', label: 'Martinique', number: '474' },
  { code: 'MR', code3: 'MRT', label: 'Mauretanien', number: '478' },
  { code: 'MU', code3: 'MUS', label: 'Mauritius', number: '480' },
  { code: 'YT', code3: 'MYT', label: 'Mayotte', number: '175' },
  { code: 'MX', code3: 'MEX', label: 'Mexiko', number: '484' },
  { code: 'FM', code3: 'FSM', label: 'Mikronesien, Föderierte Staaten von', number: '583' },
  { code: 'MD', code3: 'MDA', label: 'Moldau, Republik', number: '498' },
  { code: 'MC', code3: 'MCO', label: 'Monaco', number: '492' },
  { code: 'MN', code3: 'MNG', label: 'Mongolei', number: '496' },
  { code: 'ME', code3: 'MNE', label: 'Montenegro', number: '499' },
  { code: 'MS', code3: 'MSR', label: 'Montserrat', number: '500' },
  { code: 'MA', code3: 'MAR', label: 'Marokko', number: '504' },
  { code: 'MZ', code3: 'MOZ', label: 'Mosambik', number: '508' },
  { code: 'MM', code3: 'MMR', label: 'Myanmar', number: '104' },
  { code: 'NA', code3: 'NAM', label: 'Namibia', number: '516' },
  { code: 'NR', code3: 'NRU', label: 'Nauru', number: '520' },
  { code: 'NP', code3: 'NPL', label: 'Nepal', number: '524' },
  { code: 'NC', code3: 'NCL', label: 'Neukaledonien', number: '540' },
  { code: 'NZ', code3: 'NZL', label: 'Neuseeland', number: '554' },
  { code: 'NI', code3: 'NIC', label: 'Nicaragua', number: '558' },
  { code: 'NE', code3: 'NER', label: 'Niger', number: '562' },
  { code: 'NG', code3: 'NGA', label: 'Nigeria', number: '566' },
  { code: 'NU', code3: 'NIU', label: 'Niue', number: '570' },
  { code: 'NF', code3: 'NFK', label: 'Norfolkinsel', number: '574' },
  { code: 'MK', code3: 'MKD', label: 'Nordmazedonien', number: '807' },
  { code: 'MP', code3: 'MNP', label: 'Nördliche Marianen', number: '580' },
  { code: 'NO', code3: 'NOR', label: 'Norwegen', number: '578' },
  { code: 'OM', code3: 'OMN', label: 'Oman', number: '512' },
  { code: 'PK', code3: 'PAK', label: 'Pakistan', number: '586' },
  { code: 'PW', code3: 'PLW', label: 'Palau', number: '585' },
  { code: 'PS', code3: 'PSE', label: 'Palästinensisches Territorium, besetzt', number: '275' },
  { code: 'PA', code3: 'PAN', label: 'Panama', number: '591' },
  { code: 'PG', code3: 'PNG', label: 'Papua-Neuguinea', number: '598' },
  { code: 'PY', code3: 'PRY', label: 'Paraguay', number: '600' },
  { code: 'PE', code3: 'PER', label: 'Peru', number: '604' },
  { code: 'PH', code3: 'PHL', label: 'Philippinen', number: '608' },
  { code: 'PN', code3: 'PCN', label: 'Pitcairn', number: '612' },
  { code: 'QA', code3: 'QAT', label: 'Katar', number: '634' },
  { code: 'RE', code3: 'REU', label: 'Réunion', number: '638' },
  { code: 'RU', code3: 'RUS', label: 'Russische Föderation', number: '643' },
  { code: 'RW', code3: 'RWA', label: 'Ruanda', number: '646' },
  { code: 'BL', code3: 'BLM', label: 'Saint-Barthélemy', number: '652' },
  { code: 'SH', code3: 'SHN', label: 'St. Helena, Ascension und Tristan da Cunha', number: '654' },
  { code: 'KN', code3: 'KNA', label: 'St. Kitts und Nevis', number: '659' },
  { code: 'LC', code3: 'LCA', label: 'St. Lucia', number: '662' },
  { code: 'MF', code3: 'MAF', label: 'Saint-Martin', number: '663' },
  { code: 'PM', code3: 'SPM', label: 'St. Pierre und Miquelon', number: '666' },
  { code: 'VC', code3: 'VCT', label: 'St. Vincent und die Grenadinen', number: '670' },
  { code: 'WS', code3: 'WSM', label: 'Samoa', number: '882' },
  { code: 'SM', code3: 'SMR', label: 'San Marino', number: '674' },
  { code: 'ST', code3: 'STP', label: 'São Tomé und Príncipe', number: '678' },
  { code: 'SA', code3: 'SAU', label: 'Saudi-Arabien', number: '682' },
  { code: 'SN', code3: 'SEN', label: 'Senegal', number: '686' },
  { code: 'RS', code3: 'SRB', label: 'Serbien', number: '688' },
  { code: 'SC', code3: 'SYC', label: 'Seychellen', number: '690' },
  { code: 'SL', code3: 'SLE', label: 'Sierra Leone', number: '694' },
  { code: 'SG', code3: 'SGP', label: 'Singapur', number: '702' },
  { code: 'SX', code3: 'SXM', label: 'Sint Maarten', number: '534' },
  { code: 'SB', code3: 'SLB', label: 'Salomonen', number: '090' },
  { code: 'SO', code3: 'SOM', label: 'Somalia', number: '706' },
  { code: 'ZA', code3: 'ZAF', label: 'Südafrika', number: '710' },
  {
    code: 'GS',
    code3: 'SGS',
    label: 'Südgeorgien und die Südlichen Sandwichinseln',
    number: '239'
  },
  { code: 'SS', code3: 'SSD', label: 'Südsudan', number: '728' },
  { code: 'LK', code3: 'LKA', label: 'Sri Lanka', number: '144' },
  { code: 'SD', code3: 'SDN', label: 'Sudan', number: '729' },
  { code: 'SR', code3: 'SUR', label: 'Suriname', number: '740' },
  { code: 'SJ', code3: 'SJM', label: 'Svalbard und Jan Mayen', number: '744' },
  { code: 'SY', code3: 'SYR', label: 'Syrien', number: '760' },
  { code: 'TW', code3: 'TWN', label: 'Taiwan', number: '158' },
  { code: 'TJ', code3: 'TJK', label: 'Tadschikistan', number: '762' },
  { code: 'TZ', code3: 'TZA', label: 'Tansania, Vereinigte Republik', number: '834' },
  { code: 'TH', code3: 'THA', label: 'Thailand', number: '764' },
  { code: 'TL', code3: 'TLS', label: 'Timor-Leste', number: '626' },
  { code: 'TG', code3: 'TGO', label: 'Togo', number: '768' },
  { code: 'TK', code3: 'TKL', label: 'Tokelau', number: '772' },
  { code: 'TO', code3: 'TON', label: 'Tonga', number: '776' },
  { code: 'TT', code3: 'TTO', label: 'Trinidad und Tobago', number: '780' },
  { code: 'TN', code3: 'TUN', label: 'Tunesien', number: '788' },
  { code: 'TM', code3: 'TKM', label: 'Turkmenistan', number: '795' },
  { code: 'TC', code3: 'TCA', label: 'Turks- und Caicosinseln', number: '796' },
  { code: 'TV', code3: 'TUV', label: 'Tuvalu', number: '798' },
  { code: 'UG', code3: 'UGA', label: 'Uganda', number: '800' },
  { code: 'UA', code3: 'UKR', label: 'Ukraine', number: '804' },
  { code: 'AE', code3: 'ARE', label: 'Vereinigte Arabische Emirate', number: '784' },
  { code: 'UM', code3: 'UMI', label: 'United States Minor Outlying Islands', number: '581' },
  { code: 'US', code3: 'USA', label: 'Vereinigte Staaten von Amerika', number: '840' },
  { code: 'UY', code3: 'URY', label: 'Uruguay', number: '858' },
  { code: 'UZ', code3: 'UZB', label: 'Usbekistan', number: '860' },
  { code: 'VU', code3: 'VUT', label: 'Vanuatu', number: '548' },
  { code: 'VE', code3: 'VEN', label: 'Venezuela', number: '862' },
  { code: 'VN', code3: 'VNM', label: 'Vietnam', number: '704' },
  { code: 'VG', code3: 'VGB', label: 'Britische Jungferninseln', number: '092' },
  { code: 'VI', code3: 'VIR', label: 'Amerikanische Jungferninseln', number: '850' },
  { code: 'WF', code3: 'WLF', label: 'Wallis und Futuna', number: '876' },
  { code: 'EH', code3: 'ESH', label: 'Westsahara', number: '732' },
  { code: 'YE', code3: 'YEM', label: 'Jemen', number: '887' },
  { code: 'ZM', code3: 'ZMB', label: 'Sambia', number: '894' },
  { code: 'ZW', code3: 'ZWE', label: 'Simbabwe', number: '716' }
];

export const germanLabels = {
  // applicant: {
  referenceId: 'Referenz-ID',
  title_prof: 'Titel.',
  title_dr: 'Titel',
  gender: 'Geschlecht',
  firstlabel: 'Vorname',
  lastlabel: 'Nachname',
  dob: 'Geburtsdatum',
  birthPlace: 'Geburtsort',
  nationality: 'Staatsangehörigkeit',
  inGermany: 'In Deutschland',
  inGermanySince: 'In Deutschland seit',
  residencePermit_type: 'Aufenthaltstitel',
  residencePermit_limitedTo: 'Beschränkt bis',
  workPermit_type: 'Arbeitserlaubnis',
  workPermit_limitedTo: 'Arbeitserlaubnis Befristet bis',
  maritalStatus_type: 'Familienstand',
  separateGoodAgreed: 'Wurde zwischen den Partnern Gütertrennung vereinbart?',
  residenseSince: 'Wohnhaft seit',
  street: 'Straße',
  houseNo: 'Nr',
  plz: 'PLZ',
  ort: 'Ort',
  taxId: 'Steuer-ID',
  occupation_type: 'Art der Beschäftigung',
  profession: 'Beruf',
  retirementDate: 'Rentenbeginn',
  statutoryPensionMonthly: 'Beamtenpension',
  privatePensionMonthly: 'Private Miete',
  otherIncomeMonthly: 'Sonstiges Einkommen',
  employmentType_employer_label: 'Arbeitgeber',
  employmentType_employer_inGermany: 'Ist der Arbeitgeber in Deutschland ansässig?',
  employmentType_employer_inGermanyComment: 'Kommentar Arbeitgeber in Deutschland',
  probationaryPeriod: 'Probezeit',
  noOfSalriesPerYear: 'Anzahl der Gehälter pro Jahr',
  employmentSince: 'Beamtet seit',
  employmentStatus: 'Beschäftigungsstatus',
  monthlyIncome: 'Einkommen Netto',
  grossAnnualIncomeExpected: 'Einkommen akt. Jahr',
  prevGrossAnnualIncome: 'Einkommen Vorjahr',
  socialSecurityNumber: 'Sozialversicherungsnummer',
  phonePrefix: 'Telefon',
  phoneNumber: 'Telefonnummer',
  email: 'E-Mail',
  additionalInfo: 'Weitere Kontaktmöglichkeit',
  // },
  // immobile: {
  label: 'Label',
  address_street: 'Straße',
  address_houseNo: 'Nr',
  address_plz: 'PLZ',
  address_ort: 'Ort',
  typ_type: 'Art der Immobilie',
  plotSize: 'Grundstücksgröße',
  propertyType: 'Art der Immobilie',
  parkingSpacesCapture_type: 'Typ der Parkplätze',
  parkingSpaces_typ: 'Typ des Parkplatzes',
  rentCapture_type: 'Art der Miete',
  rentMonthly: 'Monatliche Miete',
  groundRentAnnual: 'Jährlicher Erbbauzins',
  propertyOwner: 'Eigentümer des Grundstücks',
  termUntil: 'Laufzeit bis',
  landRegInfoCapture_type: 'Typ der Grundbuchangabe',
  landRegInfoCapture_ort: 'Grundbuch von (Ort)',
  landRegInfoCapture_sheet: 'Blatt (Band: optional)',
  landRegInfoCapture_districtCourt: 'Amtsgericht',
  landRegInfoCapture_hallways_corridor: 'Flur',
  landRegInfoCapture_hallways_hallway: 'Flurstück',
  landRegInfoCapture_hallways_share_portion: 'Anteil am Flurstück',
  landRegInfoCapture_hallways_share_total: 'Gesamt',
  landRegInfoCapture_hallways_size: 'Anteil am Flurstück',
  rightsInDivision2Capture_type: 'Typ der Rechte in Abteilung 2',
  rightsInDivision2Capture_sum: 'Summe der Rechte in Abteilung 2',
  rightsInDivision2Capture_description: 'Beschreibung der Rechte in Abteilung 2',
  notes: 'Beschreibung',
  marketValue: 'Betrag',
  comment: 'Kommentar',
  use: 'Nutzung',
  maxAmountToBePaidOnSale: 'Maximaler Betrag bei Verkauf',
  // },
  // loanListCapture: {
  lender_type: 'Darlehensart',
  productProvider: 'Darlehensgeber',
  mortgage: 'Grundschuld',
  loanAmount: 'Darlehensbetrag',
  monthlyRate: 'Rate',
  targetInterest: 'Sollzins',
  interestRateFixedUntil: 'Zinsbindung bis',
  endOfTerm: 'Laufzeitende',
  residualDebt_current: 'ktuelle Restschuld',
  residualDebt_forTheReplacementDate: 'Restschuld zum Ablösetermin',
  loanAccountNumber: 'Darlehenskontonummer/IBAN',
  type: 'Art des Darlehens',
  primaryDebtType: 'Grundschuldart',
  // },
  // assets: {
  creditBalance: 'Kredit',
  intIncomeYearly: 'Zinseinkommen',
  maxAmountToBeDeposited: 'Maximaler Einzahlungsbetrag',
  comment: 'Kommentar',
  currentValue: 'Aktueller Wer',
  amountMonthly: 'Monatlicher Betrag',
  depositValue: 'Einzahlungswert',
  savedAmount: 'Beitrag',
  savingsBank: 'Bausparvertrag',
  contractNumber: 'Vertragsnummer',
  rate: 'Rate',
  startOfContract: 'Vertragsbeginn',
  annualFee: 'Jahresgebühr',
  contributionMonthly: 'Monatlicher Beitrag',
  buildingSavingsSum: 'Bausparsumme',
  allocationDate: 'Zuteilungsdatum',
  repuchaseValue: 'Rückkaufswert',
  premiumMonthly: 'Monatliche Prämie',
  insuranceCompany: 'Versicherungsgesellschaft',
  contractDate: 'Vertragsdatum',
  endOfContract: 'Vertragsende',
  typeOfInsurance: 'Versicherungsart',
  sumInsured: 'Versicherungssumme',
  administrateFeesAnnual: 'Jährliche Verwaltungsgebühren',
  // },
  // income: {
  totalIncomeFromCapitalAssets: 'Gesamteinkommen aus Kapitalanlagen',
  totalVariableIncomeMonthly: 'Gesamtvariable monatliche Einkünfte',
  amountMonthly: 'Monatlicher Betrag',
  startOfActivity: 'Beginn der Nebentätigkeit',
  totalSpousalSupport: 'Gesamter Ehegattenunterhalt',
  amount: 'Betrag',
  comment: 'Kommentar',
  // },
  // expenses: {
  totalRentalExpenses: 'Gesamte Mietkosten',
  amountMonthly: 'Monatlicher Betrag',
  withFinancing: 'Entfallen mit Finanzierung',
  totalPrivateHealthInsurancesMonthly: 'Gesamtprivate Krankenversicherungen monatlich',
  maintenanceObligationsMonthly: 'Wartungspflichten monatlich',
  amount: 'Gesamtsonstige Versicherungsaufwendungen monatlich',
  comment: 'Kommentar',
  // },
  // liabilities: {
  rateMonthly: 'Monatliche Rate',
  creditor: 'Gläubiger',
  endOfTerm: 'Ende der Laufzeit',
  residualDebt: 'Restschuld',
  isRemoved: 'Entfernt',
  comment: 'Kommentar',
  // },
  // finPurpose: {
  finPurpose: 'Finanzierungszweck',
  furnitureCosts: 'Kosten für Möbel',
  amount: 'Betrag',
  comment: 'Kommentar',
  settledCosts: 'Beglichene Kosten',
  worth: 'Grunderwerbsteuer',
  unit: 'Einheit',
  purchasePrice: 'Kaufpreis',
  modernizationCostsIncludingOwnServices: 'Modernisierungskosten einschließlich Eigenleistungen',
  renovationCosts: 'Renovierungskosten',
  ownContribution: 'Eigenleistung',
  referenceIdExistingLoan: 'Referenz-ID des bestehenden Darlehens',
  stepsBackInRank: 'Rangrücktritt',
  // },
  // unsecuredLoans: {
  typ: 'Arbeitgeberdarlehen',
  lender: 'Gläubiger',
  amount: 'Betrag',
  rateMonthly: 'Monatsrate',
  endOfFixedIntPeriod: 'Ende der Festzinsperiode',
  endOfTerm: 'Laufzeitende',
  comment: 'Kommentar',
  // },
  // financeModule: {
  referenceId: 'Referenz-ID',
  loanAmount: 'Darlehensbetrag',
  fixedInterestInyears: 'Festzinsjahre',
  RepaymentRateInPercent: 'RückzahlungsrateInProzent',
  repaymentStart: 'Rückzahlungsbeginn',
  specialRepaymentAnnual: 'JährlicheSondertilgung',
  payoutDate: 'Auszahlungsdatum',
  interestFreePeriodInmonths: 'ZinsfreiePeriodeInMonaten',
  customerReferenceIdOfTheRiesterFundedPerson: 'Kundenreferenz-IDDesRiesterGeförderten',
  provision: 'Provision',
  customerreferenceIdsTheContractualPartner: 'Kundenreferenz-IDsDesVertragspartners',
  closingFeeMode: 'Schlussgebührenmodus',
  use: 'Nutzung',
  rateList: 'Satzliste',
  startDate: 'Startdatum',
  amount: 'Betrag',
  allocationDate: 'Zuweisungsdatum',
  payable: 'Zahlbar',
  term: 'Laufzeit',
  quantity: 'Menge',
  useOfRiesterAllowance: 'NutzungDerRiesterzulage',
  referenceId: 'Referenz-ID',
  loanAmount: 'Darlehensbetrag',
  fixedInterestInyears: 'Festzinsjahre',
  RepaymentRateInPercent: 'RückzahlungsrateInProzent',
  repaymentStart: 'Rückzahlungsbeginn',
  specialRepaymentAnnual: 'JährlicheSondertilgung',
  payoutDate: 'Auszahlungsdatum',
  provision: 'Provision',
  loanAmount: 'Darlehensbetrag',
  kfwFinally: 'KFWEndgültig',
  RepaymentRateInPercent: 'RückzahlungsrateInProzent',
  repaymentStart: 'Rückzahlungsbeginn',
  termInyears: 'LaufzeitInJahren',
  fixedInterestInyears: 'Festzinsjahre',
  repaymentFreeStartupYears: 'RückzahlungsfreieGründungsjahre',
  referenceId: 'Referenz-ID',
  loanAmount: 'Darlehensbetrag',
  termInMonths: 'LaufzeitInMonaten',
  provision: 'Provision',
  customerReferenceIdofInsuredPerson: 'Kundenreferenz-IDDesVersicherten',
  StartOfInsurance: 'Versicherungsbeginn',
  insuranceTermInyears: 'VersicherungsdauerInJahren',
  financingMethod: 'Finanzierungsart',
  riskToBeCovered: 'RisikoZuDeckendes',
  sumInsured: 'Versicherungssumme',
  insuredRate: 'VersicherteRate',
  // },
  // bankDetails: {
  iban: 'IBAN',
  bic: 'BIC',
  accountHolderlabel: 'KontoinhaberName'
  // }
};

export const newMerge = (serverObj = {}, thirdPartyObj = {}) => {
  const mergedObj = {};

  // Helper function to exclude specific keys
  const excludedKeys = ['isDifferent', 'isNew', 'isServerNew', 'thirdPartyData'];
  const keys = new Set([...Object.keys(serverObj), ...Object.keys(thirdPartyObj)]);

  keys.forEach((key) => {
    if (key === 'unsecuredExternalLoans') {
      return;
    }
    if (key === 'finPurpose') {
      mergedObj[key] = serverObj[key]; // Keep finPurpose unchanged
      return;
    }
    if (excludedKeys.includes(key)) return;

    const serverValue = serverObj[key];
    const thirdPartyValue = thirdPartyObj[key];

    if (Array.isArray(serverValue) && Array.isArray(thirdPartyValue)) {
      // Merge arrays based on _id
      mergedObj[key] = externalLoansMerge(serverValue, thirdPartyValue);
    } else if (
      typeof serverValue === 'object' &&
      typeof thirdPartyValue === 'object' &&
      serverValue !== null &&
      thirdPartyValue !== null
    ) {
      // Recursively merge objects
      mergedObj[key] = newMerge(serverValue, thirdPartyValue);
    } else if (thirdPartyValue === undefined) {
      // Key only exists in server, take server value and add isServerNew flag
      mergedObj[key] = { ...serverValue, isServerNew: true };
    } else if (serverValue === undefined) {
      // Key only exists in third party, take third party value and add isNew flag
      mergedObj[key] = { thirdPartyData: thirdPartyValue, isNew: true };
    } else {
      // Key exists in both, compare values
      const isDifferent = deepCompareValues(serverValue, thirdPartyValue);
      mergedObj[key] = isDifferent
        ? { value: serverValue, isDifferent: true, thirdPartyData: thirdPartyValue } // Keep values together
        : serverValue;
    }
  });

  return mergedObj;
};

// Function to merge arrays based on _id
const mergeArrayWithDifferences = (serverArray = [], thirdPartyArray = []) => {
  const mergedArray = [];
  const serverMap = new Map(serverArray.map((item) => [item._id, item]));

  thirdPartyArray.forEach((thirdPartyItem) => {
    const serverItem = serverMap.get(thirdPartyItem._id);

    if (serverItem) {
      // Merge objects within the array and add isDifferent if necessary
      const isDifferent = deepCompareValues(serverItem, thirdPartyItem);
      mergedArray.push(
        isDifferent
          ? { ...newMerge(serverItem, thirdPartyItem), isDifferent: true }
          : { ...newMerge(serverItem, thirdPartyItem) }
      );

      serverMap.delete(thirdPartyItem._id); // Remove matched item from serverMap
    } else {
      // Only in thirdPartyArray, mark as new
      mergedArray.push({ ...thirdPartyItem, isNew: true });
    }
  });

  // Remaining items in serverArray are new to thirdPartyArray
  serverMap.forEach((serverItem) => {
    mergedArray.push({ ...serverItem, isServerNew: true });
  });

  return mergedArray;
};

export const externalLoansMerge = (serverArray = [], thirdPartyArray = []) => {
  const mergedArray = [];
  const serverMap = new Map(serverArray.map((item) => [item.typ, item]));

  thirdPartyArray.forEach((thirdPartyItem) => {
    const serverItem = serverMap.get(thirdPartyItem.typ);

    if (serverItem) {
      // Compare values for differences
      const isDifferent = deepCompareValues(serverItem, thirdPartyItem);

      // Push merged item with isDifferent flag if a difference is found
      mergedArray.push({
        ...serverItem,
        ...(isDifferent ? { isDifferent, thirdPartyData: thirdPartyItem } : {})
      });

      serverMap.delete(thirdPartyItem.typ); // Remove matched item from serverMap
    } else {
      // Mark third-party item as new if no match is found in serverArray
      mergedArray.push({
        isNew: true,
        ...thirdPartyItem
      });
    }
  });

  // Add remaining items from the serverArray as new on the server side
  serverMap.forEach((serverItem) => {
    mergedArray.push({
      isNewServer: true,
      ...serverItem
    });
  });

  return mergedArray;
};

export const parkingObjectMerge = (serverObj = {}, thirdPartyObj = {}) => {
  const mergedObj = {};

  // Helper function to exclude specific keys
  const excludedKeys = ['isDifferent', 'isNew', 'isServerNew', 'thirdPartyData'];
  const keys = new Set([...Object.keys(serverObj), ...Object.keys(thirdPartyObj)]);

  keys.forEach((key) => {
    if (excludedKeys.includes(key)) return;

    const serverValue = serverObj[key];
    const thirdPartyValue = thirdPartyObj[key];

    if (Array.isArray(serverValue) && Array.isArray(thirdPartyValue)) {
      // Merge arrays based on _id
      mergedObj[key] = parkingArrayMerge(serverValue, thirdPartyValue);
    } else if (
      typeof serverValue === 'object' &&
      typeof thirdPartyValue === 'object' &&
      serverValue !== null &&
      thirdPartyValue !== null
    ) {
      // Recursively merge objects
      mergedObj[key] = newMerge(serverValue, thirdPartyValue);
    } else if (thirdPartyValue === undefined) {
      // Key only exists in server, take server value and add isServerNew flag
      mergedObj[key] = { ...serverValue, isServerNew: true };
    } else if (serverValue === undefined) {
      // Key only exists in third party, take third party value and add isNew flag
      mergedObj[key] = { thirdPartyData: thirdPartyValue, isNew: true };
    } else {
      // Key exists in both, compare values
      const isDifferent = deepCompareValues(serverValue, thirdPartyValue);
      mergedObj[key] = isDifferent
        ? { value: serverValue, isDifferent: true, thirdPartyData: thirdPartyValue } // Keep values together
        : serverValue;
    }
  });

  return mergedObj;
};

export const parkingArrayMerge = (original = [], thirdParty = []) => {
  // Add source flag to the original items
  const originalWithSource = original.map((item) => ({
    ...item,
    source: 'server'
  }));

  // Add source flag to the thirdParty items
  const thirdPartyWithSource = thirdParty.map((item) => ({
    ...item,
    source: 'thirdParty'
  }));

  // Combine both arrays
  return [...originalWithSource, ...thirdPartyWithSource];
};

// Build tree structure
export const buildTree = (list) => {
  const map = {};
  const roots = [];

  list.forEach((item) => {
    map[item.id] = { ...item, children: [] };
  });

  list.forEach((item) => {
    if (item.parentId && map[item.parentId]) {
      map[item.parentId].children.push(map[item.id]);
    } else {
      roots.push(map[item.id]);
    }
  });

  return roots;
};

export const generateOptions = (nodes, level = 1) => {
  return nodes.flatMap((node) => {
    const indent = '\u00A0\u00A0\u00A0\u00A0'.repeat(level);
    const option = (
      <option key={node.id} value={node.id}>
        {indent + node.name}
      </option>
    );
    return [option, ...generateOptions(node.children, level + 1)];
  });
};

export const getTitle = (type) => {
  if (type === FinancingModulesEnum.ANNUITAETEN_DARLEHEN) {
    return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.ANNUITY_LOAN" />;
  } else if (type === FinancingModulesEnum.FORWARD_DARLEHEN) {
    return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.FORWARD_LOAN" />;
  } else if (type === FinancingModulesEnum.PRIVAT_DARLEHEN) {
    return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.PERSONAL_LOAN" />;
  } else if (type === FinancingModulesEnum.VARIABLES_DARLEHEN) {
    return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.VARIABLE_LOAN" />;
  } else if (type === FinancingModulesEnum.BAUSPAR_DARLEHEN) {
    return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.BUILDING_SOCITY_LOAN" />;
  } else if (type === FinancingModulesEnum.ZWISCHENFINANZIERUNG) {
    return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.BRIDGE_FINANCE" />;
  } else if (type === FinancingModulesEnum.KFW_DARLEHEN) {
    return 'Kfw Darlehen';
    // if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_124) {
    //   return (
    //     <>
    //       <Translations text="PLAN_OBJECT_DATA.KFW.CREATE_HOME_OWNERSHIP" />
    //       <br />
    //       <Typography as="p" variant="subtitle2">
    //         <Translations text="PLAN_OBJECT_DATA.KFW.CREATE_HOME_PROGRAM" />
    //       </Typography>
    //     </>
    //   );
    // } else if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_261_SANIERUNG) {
    //   return (
    //     <>
    //       <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT" />
    //       <br />
    //       <Typography as="p" variant="subtitle2">
    //         <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT_PROGRAM" />
    //       </Typography>
    //     </>
    //   );
    // } else if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_297) {
    //   return (
    //     <>
    //       <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT_CONSTRUCTION" />
    //       <br />
    //       <Typography as="p" variant="subtitle2">
    //         <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_297" />
    //       </Typography>
    //     </>
    //   );
    // } else if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_298) {
    //   return (
    //     <>
    //       <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT_CONSTRUCTION" />
    //       <br />
    //       <Typography as="p" variant="subtitle2">
    //         <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_298" />
    //       </Typography>
    //     </>
    //   );
    // } else if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_300) {
    //   return (
    //     <>
    //       <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT_CONSTRUCTION" />
    //       <br />
    //       <Typography as="p" variant="subtitle2">
    //         <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_300" />
    //       </Typography>
    //     </>
    //   );
    // } else if (finModule?.program?.['@type'] === KfwProgramEnum.KFW_PROGRAMM_159) {
    //   return (
    //     <>
    //       <Translations text="PLAN_OBJECT_DATA.KFW.MODERNIZE_YOUR_LIVING" />
    //       <br />
    //       <Typography as="p" variant="subtitle2">
    //         <Translations text="PLAN_OBJECT_DATA.KFW.PROGRAM_159" />
    //       </Typography>
    //     </>
    //   );
    // }
  } else {
    return <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.ANNUITY_LOAN" />;
  }
};

export function splitRepaymentPlan(data, currentDateStr) {
  const currentDate = new Date(currentDateStr);
  const twoYearsLater = new Date(currentDate);
  twoYearsLater.setFullYear(twoYearsLater.getFullYear() + 2);

  // find max year in dataset
  const lastDate = new Date(data[data.length - 1].datum);
  const lastYear = lastDate.getFullYear();

  // Groups
  const group1 = []; // current → 2 years (monthly)
  const group2 = []; // yearly after 2 years until final year
  const group3 = []; // final year (monthly)

  data.forEach((item) => {
    const date = new Date(item.datum);
    const year = date.getFullYear();

    if (date <= twoYearsLater) {
      // group1 (monthly within 2 years)
      group1.push(item);
    } else if (year < lastYear) {
      // group2 (only yearly at 31-Dec)
      if (date.getMonth() === 11 && date.getDate() === 31) {
        group2.push(item);
      }
    } else if (year === lastYear) {
      // group3 (monthly in last year)
      group3.push(item);
    }
  });

  return { group1, group2, group3 };
}

export function calculateTotals(array) {
  return array.reduce((totals, item) => {
    Object.keys(item).forEach((key) => {
      if (typeof item[key] === 'number') {
        totals[key] = (totals[key] || 0) + item[key];
      }
    });
    return totals;
  }, {});
}

export const navigatorCheck = (url) => {
  const ua = navigator.userAgent;
  const isSafari = /^((?!chrome|crios|fxios|edgios|android).)*safari/i.test(ua);

  if (isSafari) {
    // Safari → open same tab (popup blockers are strict)
    window.location.replace(url);
  } else {
    // Others → open in new tab
    window.open(url, '_blank');
  }
};

export const trackDiffCredit = (original, updated) => {
  if (typeof original !== 'object' || original === null) {
    return original !== updated ? updated : undefined;
  }

  if (Array.isArray(original)) {
    return JSON.stringify(original) !== JSON.stringify(updated) ? updated : undefined;
  }

  const diff = {};

  Object.keys(updated).forEach((key) => {
    const changed = trackDiffCredit(original[key], updated[key]);
    if (changed !== undefined) {
      diff[key] = changed;
    }
  });

  return Object.keys(diff).length > 0 ? diff : undefined;
};

export const hexToRGBA = (hexCode, opacity) => {
  let hex = hexCode.replace('#', '');
  if (hex.length === 3) {
    hex = `${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

export const getDocumentsByRoleAndStatus = (
  customerDocumentList = [],
  categories = [],
  role,
  filter = 'ALL'
) => {
  return customerDocumentList
    .map((group) => {
      const filteredSlots = group.documentSlots.filter((slot) => {
        // Find preset config
        const categoryConfig = categories.find((cat) => cat.type === group.type);

        const preset = categoryConfig?.presets?.find((p) => p.id === slot.key);

        if (!preset) return false;

        // APPLICANT can see everything
        let roleMatch = true;

        if (role !== 'APPLICANT') {
          const allowedRoles = preset.role;

          roleMatch = !allowedRoles || allowedRoles.length === 0 || allowedRoles.includes(role);
        }

        if (!roleMatch) return false;

        // Status filtering
        switch (filter) {
          case 'APPROVED':
            return slot.status === 'APPROVED';

          case 'OPEN':
            return slot.status !== 'APPROVED';

          case 'ALL':
          default:
            return true;
        }
      });

      return {
        ...group,
        documentSlots: filteredSlots
      };
    })
    .filter((group) => group.documentSlots.length > 0);
};

export function focusOnboardingTarget(target) {
  const element = document.querySelector(`[data-onboarding-target="${target}"]`);

  if (!element) {
    console.warn(`Onboarding target not found: ${target}`);
    return;
  }

  element.scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  });

  // Restart animation if this field was highlighted previously.
  element.classList.remove('onboarding-highlight');

  // Force browser to restart the CSS animation.
  void element.offsetWidth;

  element.classList.add('onboarding-highlight');

  const input = element.querySelector('input, textarea, select, button, [tabindex]');

  window.setTimeout(() => {
    (input || element).focus?.({ preventScroll: true });
  }, 350);

  window.setTimeout(() => {
    element.classList.remove('onboarding-highlight');
  }, 2800);
}

export function hrSchluessel(hr) {
  const roh = text(hr).toUpperCase();
  if (!roh) return '';
  const m = /\b(HR\s*[AB]|GNR|PR|VR)\s*[:.]?\s*(\d[\d\s.]*)/.exec(roh);
  if (m) return `${m[1].replace(/\s+/g, '')}${m[2].replace(/[^\d]/g, '')}`;

  return roh.replace(/[^A-Z0-9]/g, '');
}
