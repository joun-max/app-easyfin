import moment from 'moment';
import _ from 'lodash';

export const isDate = (d) => d instanceof Date;
export const isEmpty = (o) => Object.keys(o).length === 0;
export const isObject = (o) => o != null && typeof o === 'object';
export const hasOwnProperty = (o, ...args) => Object.prototype.hasOwnProperty.call(o, ...args);
export const isEmptyObject = (o) => isObject(o) && isEmpty(o);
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
  ImmobilientypEnum
} from './LoanAppEnums ';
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

export const formatAddress = (address) => {
  const { address1, street, city, zipCode, country } = address;

  const parts = [
    address1 && address1.trim(),
    street && street.trim(),
    city && city.trim(),
    country && country.trim(),
    zipCode && zipCode.toString()
  ];

  // Filter out any empty or undefined parts
  const filteredParts = parts.filter((part) => part && part.length > 0);

  // Join the parts with a comma and space
  return filteredParts.join(', ');
};

export const formatPhoneNumber = (phoneNumber) => {
  if (!phoneNumber || typeof phoneNumber !== 'string') return '';

  // Remove any non-digit characters from the phone number
  const cleaned = phoneNumber.replace(/\D/g, '');

  // Ensure the cleaned phone number has the correct length
  if (cleaned.length !== 10) return phoneNumber;

  // Format the phone number
  const part1 = cleaned.slice(0, 4);
  const part2 = cleaned.slice(4, 7);
  const part3 = cleaned.slice(7);

  return `${part1}-${part2} ${part3}`;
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

export const BuildingSavingOption = [
  {
    id: 101210,
    label: 'Bausparsumme in €',
    value: 'SPARBEGINN'
  },
  {
    id: 101211,
    label: 'Sparrate in €',
    value: 'BAUSPARSUMME'
  },
  {
    id: 101212,
    label: 'Tilgungsrate in €',
    value: 'MONATLICHER_SPARBEITRAG'
  },
  {
    id: 101213,
    label: 'Zuteilungszeitpunkt',
    value: 'ZUTEILUNGSZEITPUNKT'
  },
  {
    id: 101214,
    label: 'Sparbeginn',
    value: 'TILGUNGSRATE'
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
  // console.log('valaaa0',val,moment(val).format("DD-MM-YYYY"))
  return moment(val).format('DD-MM-YYYY');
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
      result = `a week ago`;
    } else if (days > 13 && days <= 25) {
      result = `${weeks} weeks ago`;
    } else if (days > 30) {
      result = `${months} months ago`;
    }
  } else {
    if (days === 0) {
      result = `today`;
    } else {
      result = `${days} days ago`;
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
  if (a) {
    console.log(4444, 'obj1', obj1);
    console.log(4444, 'obj2', obj2);
  }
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
//   //   // debugger;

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
  if (aaa) {
    console.log(33333333, 'arr1', arr1);
    console.log(33333333, 'arr', arr2);
  }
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
  { code: 'DE', label: 'Deutschland' },
  { code: 'FR', label: 'Frankreich' },
  { code: 'NL', label: 'Niederlande' },
  { code: 'CH', label: 'Schweiz' },
  { code: 'TR', label: 'Türkei' },
  { code: 'UK', label: 'Großbritannien und Nordirland' },
  { code: 'BE', label: 'Belgien' },
  { code: 'BG', label: 'Bulgarien' },
  { code: 'DK', label: 'Dänemark' },
  { code: 'EE', label: 'Estland' },
  { code: 'FI', label: 'Finnland' },
  { code: 'EL', label: 'Griechenland' },
  { code: 'IE', label: 'Irland' },
  { code: 'IT', label: 'Italien' },
  { code: 'HR', label: 'Kroatien' },
  { code: 'LV', label: 'Lettland' },
  { code: 'LT', label: 'Litauen' },
  { code: 'LU', label: 'Luxemburg' },
  { code: 'MT', label: 'Malta' },
  { code: 'AT', label: 'Österreich' },
  { code: 'PL', label: 'Polen' },
  { code: 'PT', label: 'Portugal' },
  { code: 'RO', label: 'Rumänien' },
  { code: 'SE', label: 'Schweden' },
  { code: 'SK', label: 'Slowakei' },
  { code: 'SI', label: 'Slowenien' },
  { code: 'ES', label: 'Spanien' },
  { code: 'CZ', label: 'Tschechische Republik' },
  { code: 'HU', label: 'Ungarn' },
  { code: 'CY', label: 'Zypern' },
  { code: 'AF', label: 'Afghanistan' },
  { code: 'EG', label: 'Ägypten Arabische Republik' },
  { code: 'AX', label: 'Åland' },
  { code: 'AL', label: 'Albanien' },
  { code: 'DZ', label: 'Algerien' },
  { code: 'AS', label: 'Amerikanisch-Samoa' },
  { code: 'AD', label: 'Andorra Fürstentum' },
  { code: 'AO', label: 'Angola' },
  { code: 'AI', label: 'Anguilla' },
  { code: 'AQ', label: 'Antarktis' },
  { code: 'AG', label: 'Antigua und Barbuda' },
  { code: 'GQ', label: 'Äquatorialguinea Republik' },
  { code: 'AR', label: 'Argentinien' },
  { code: 'AM', label: 'Armenien' },
  { code: 'AW', label: 'Aruba' },
  { code: 'AZ', label: 'Aserbaidschan' },
  { code: 'ET', label: 'Äthiopien' },
  { code: 'AU', label: 'Australien' },
  { code: 'BS', label: 'Bahamas' },
  { code: 'BH', label: 'Bahrain' },
  { code: 'BD', label: 'Bangladesch' },
  { code: 'BB', label: 'Barbados' },
  { code: 'BZ', label: 'Belize' },
  { code: 'BJ', label: 'Benin' },
  { code: 'BM', label: 'Bermuda-Inseln' },
  { code: 'BT', label: 'Bhutan' },
  { code: 'BO', label: 'Bolivien' },
  { code: 'BA', label: 'Bosnien und Herzegowina' },
  { code: 'BW', label: 'Botsuana' },
  { code: 'BV', label: 'Bouvet-Insel' },
  { code: 'BR', label: 'Brasilien' },
  { code: 'IO', label: 'Britische Territorien im Indischen Ozean' },
  { code: 'BN', label: 'Brunei Darussalam' },
  { code: 'BF', label: 'Burkina Faso' },
  { code: 'BI', label: 'Burundi' },
  { code: 'CL', label: 'Chile' },
  { code: 'CN', label: 'China' },
  { code: 'CK', label: 'Cookinseln' },
  { code: 'CR', label: 'Costa Rica' },
  { code: 'CI', label: "Côte d'Ivoire" },
  { code: 'DM', label: 'Dominica' },
  { code: 'DO', label: 'Dominikanische Republik' },
  { code: 'DJ', label: 'Dschibuti' },
  { code: 'EC', label: 'Ecuador' },
  { code: 'SV', label: 'El Salvador' },
  { code: 'ER', label: 'Eritrea' },
  { code: 'FK', label: 'Falkland-Inseln (Malvinen)' },
  { code: 'FO', label: 'Färöer-Inseln' },
  { code: 'FJ', label: 'Fidschi' },
  { code: 'TF', label: 'Franz. Südpolarterritorien' },
  { code: 'GF', label: 'Französisch-Guyana' },
  { code: 'PF', label: 'Französisch-Polynesien' },
  { code: 'GA', label: 'Gabun' },
  { code: 'GM', label: 'Gambia' },
  { code: 'GE', label: 'Georgien' },
  { code: 'GH', label: 'Ghana' },
  { code: 'GI', label: 'Gibraltar' },
  { code: 'GD', label: 'Grenada' },
  { code: 'GL', label: 'Grönland' },
  { code: 'GP', label: 'Guadeloupe' },
  { code: 'GU', label: 'Guam' },
  { code: 'GT', label: 'Guatemala' },
  { code: 'GN', label: 'Guinea' },
  { code: 'GW', label: 'Guinea-Bissau' },
  { code: 'GY', label: 'Guyana' },
  { code: 'HT', label: 'Haiti' },
  { code: 'HM', label: 'Heard-, MacDonald-Inseln' },
  { code: 'HN', label: 'Honduras' },
  { code: 'HK', label: 'Hongkong' },
  { code: 'IN', label: 'Indien' },
  { code: 'ID', label: 'Indonesien' },
  { code: 'IQ', label: 'Irak' },
  { code: 'IR', label: 'Iran, Islamische Republik' },
  { code: 'IS', label: 'Island' },
  { code: 'IL', label: 'Israel' },
  { code: 'JM', label: 'Jamaika' },
  { code: 'JP', label: 'Japan' },
  { code: 'YE', label: 'Jemen' },
  { code: 'JO', label: 'Jordanien' },
  { code: 'VG', label: 'Jungfern-Inseln (UK)' },
  { code: 'VI', label: 'Jungfern-Inseln (USA)' },
  { code: 'KY', label: 'Kaiman-Inseln' },
  { code: 'KH', label: 'Kambodscha' },
  { code: 'CM', label: 'Kamerun' },
  { code: 'CA', label: 'Kanada' },
  { code: 'CV', label: 'Kap Verde' },
  { code: 'KZ', label: 'Kasachstan' },
  { code: 'QA', label: 'Katar' },
  { code: 'KE', label: 'Kenia' },
  { code: 'KG', label: 'Kirgisistan' },
  { code: 'KI', label: 'Kiribati' },
  { code: 'CC', label: 'Kokos-Inseln' },
  { code: 'CO', label: 'Kolumbien' },
  { code: 'KM', label: 'Komoren' },
  { code: 'CD', label: 'Kongo (Dem. Rep. Kongo)' },
  { code: 'CG', label: 'Kongo (Rep. Kongo)' },
  { code: 'KR', label: 'Korea, Republik' },
  { code: 'XK', label: 'Kosovo' },
  { code: 'CU', label: 'Kuba' },
  { code: 'KW', label: 'Kuwait' },
  { code: 'LA', label: 'Laos' },
  { code: 'LS', label: 'Lesotho' },
  { code: 'LB', label: 'Libanon' },
  { code: 'LR', label: 'Liberia' },
  { code: 'LY', label: 'Libysch' },
  { code: 'MO', label: 'Macao' },
  { code: 'MG', label: 'Madagaskar' },
  { code: 'MW', label: 'Malawi' },
  { code: 'MY', label: 'Malaysia' },
  { code: 'MV', label: 'Malediven' },
  { code: 'ML', label: 'Mali' },
  { code: 'MA', label: 'Marokko' },
  { code: 'MH', label: 'Marshallinseln' },
  { code: 'MQ', label: 'Martinique' },
  { code: 'MR', label: 'Mauretanien' },
  { code: 'MU', label: 'Mauritius' },
  { code: 'YT', label: 'Mayotte' },
  { code: 'MK', label: 'Mazedonien' },
  { code: 'MX', label: 'Mexiko' },
  { code: 'FM', label: 'Mikronesien' },
  { code: 'MD', label: 'Moldau, Republik' },
  { code: 'MC', label: 'Monaco' },
  { code: 'MN', label: 'Mongolei' },
  { code: 'ME', label: 'Montenegro' },
  { code: 'MS', label: 'Montserrat' },
  { code: 'MZ', label: 'Mosambik' },
  { code: 'MM', label: 'Myanmar' },
  { code: 'NA', label: 'Namibia' },
  { code: 'NR', label: 'Nauru' },
  { code: 'NP', label: 'Nepal' },
  { code: 'NC', label: 'Neukaledonien' },
  { code: 'NZ', label: 'Neuseeland' },
  { code: 'NI', label: 'Nicaragua' },
  { code: 'AN', label: 'Niederländische Antillen' },
  { code: 'NE', label: 'Niger' },
  { code: 'NG', label: 'Nigeria' },
  { code: 'NU', label: 'Niue' },
  { code: 'KP', label: 'Nordkorea' },
  { code: 'MP', label: 'Nordliche Mariannen Insel' },
  { code: 'NF', label: 'Norfolk-Insel' },
  { code: 'OM', label: 'Oman' },
  { code: 'PK', label: 'Pakistan' },
  { code: 'PS', label: 'Palästina (besetzte Territorien)' },
  { code: 'PW', label: 'Palau' },
  { code: 'PA', label: 'Panama' },
  { code: 'PG', label: 'Papua-Neuguinea' },
  { code: 'PY', label: 'Paraguay' },
  { code: 'PE', label: 'Peru' },
  { code: 'PH', label: 'Philippinen' },
  { code: 'PN', label: 'Pitcairn-Inseln' },
  { code: 'PR', label: 'Puerto Rico' },
  { code: 'RE', label: 'Réunion' },
  { code: 'RW', label: 'Ruanda' },
  { code: 'RU', label: 'Russische Föderation' },
  { code: 'SB', label: 'Salomonen' },
  { code: 'ZM', label: 'Sambia' },
  { code: 'WS', label: 'Samoa' },
  { code: 'SM', label: 'San Marino' },
  { code: 'ST', label: 'São Tomé und Príncipe' },
  { code: 'SA', label: 'Saudi-Arabien' },
  { code: 'SN', label: 'Senegal' },
  { code: 'RS', label: 'Serbien' },
  { code: 'SC', label: 'Seychellen' },
  { code: 'SL', label: 'Sierra Leone' },
  { code: 'ZW', label: 'Simbabwe' },
  { code: 'SG', label: 'Singapur' },
  { code: 'SO', label: 'Somalia' },
  { code: 'LK', label: 'Sri Lanka' },
  { code: 'SH', label: 'St. Helena' },
  { code: 'KN', label: 'St. Kitts und Nevis' },
  { code: 'LC', label: 'St. Lucia' },
  { code: 'PM', label: 'St. Pierre und Miquelon' },
  { code: 'VC', label: 'St. Vincent' },
  { code: 'GS', label: 'Süd Georgia und Sandw. Inseln' },
  { code: 'ZA', label: 'Südafrika' },
  { code: 'SD', label: 'Sudan' },
  { code: 'SR', label: 'Suriname' },
  { code: 'SJ', label: 'Svalbard und Jan Mayen' },
  { code: 'SZ', label: 'Swasiland' },
  { code: 'SY', label: 'Syrien, Arabische Republik' },
  { code: 'TJ', label: 'Tadschikistan' },
  { code: 'TW', label: 'Taiwan' },
  { code: 'TZ', label: 'Tansania' },
  { code: 'TH', label: 'Thailand' },
  { code: 'TL', label: 'Timor-Leste' },
  { code: 'TG', label: 'Togo' },
  { code: 'TK', label: 'Tokelau' },
  { code: 'TO', label: 'Tonga' },
  { code: 'TT', label: 'Trinidad und Tobago' },
  { code: 'TD', label: 'Tschad' },
  { code: 'TN', label: 'Tunesien' },
  { code: 'TM', label: 'Turkmenistan' },
  { code: 'TC', label: 'Turks-, Caicos-Inseln' },
  { code: 'TV', label: 'Tuvalu' },
  { code: 'UM', label: 'Übrige Inseln im Pazifik der USA' },
  { code: 'UG', label: 'Uganda' },
  { code: 'UA', label: 'Ukraine' },
  { code: 'UY', label: 'Uruguay' },
  { code: 'UZ', label: 'Usbekistan' },
  { code: 'VU', label: 'Vanuatu' },
  { code: 'VA', label: 'Vatikanstadt' },
  { code: 'VE', label: 'Venezuela' },
  { code: 'AE', label: 'Vereinigte Arabische Emirate' },
  { code: 'US', label: 'Vereinigte Staaten' },
  { code: 'VN', label: 'Vietnam' },
  { code: 'WF', label: 'Wallis und Futuna' },
  { code: 'CX', label: 'Weihnachtsinsel (AUS)' },
  { code: 'BY', label: 'Weißrussland' },
  { code: 'EH', label: 'Westsahara' },
  { code: 'CF', label: 'Zentralafrikanische Republik' }
];

export const germanLabels = {
  // applicant: {
  referenceId: 'Referenz-ID',
  title_prof: 'Titel.',
  title_dr: 'Titel',
  gender: 'Geschlecht',
  firstName: 'Vorname',
  lastName: 'Nachname',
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
  employmentType_employer_name: 'Arbeitgeber',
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
  accountHolderName: 'KontoinhaberName'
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
