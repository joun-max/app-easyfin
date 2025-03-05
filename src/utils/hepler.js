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
    country && countries.find((item) => item.code3 === country.trim())?.name,
    zipCode && zipCode.toString()
  ];

  // Filter out any empty or undefined parts
  const filteredParts = parts.filter((part) => part && part.length > 0);

  // Join the parts with a comma and space
  return filteredParts.join(', ');
};
export const formatAddress2 = (address) => {
  const { address1, street, city, zipCode, country } = address;

  const parts = [
    address1 && address1.trim(),
    street && street.trim(),
    city && city.trim(),
    country && countries.find((item) => item.code === country.trim())?.name,
    zipCode && zipCode.toString()
  ];

  // Filter out any empty or undefined parts
  const filteredParts = parts.filter((part) => part && part.length > 0);

  // Join the parts with a comma and space
  return filteredParts.join(', ');
};

export const getCountryName = (code, type) => {
  if (type === 2) {
    return countries.find((item) => item.code === code)?.name;
  }
  if (type === 3) {
    return countries.find((item) => item.code3 === code)?.name;
  }

  return '-';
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
  { code: 'DE', code3: 'DEU', name: 'Deutschland', number: '276' },
  { code: 'FR', code3: 'FRA', name: 'Frankreich', number: '250' },
  { code: 'NL', code3: 'NLD', name: 'Niederlande', number: '528' },
  { code: 'CH', code3: 'CHE', name: 'Schweiz', number: '756' },
  { code: 'TR', code3: 'TUR', name: 'Türkei', number: '792' },
  {
    code: 'GB',
    code3: 'GBR',
    name: 'Großbritannien und Nordirland',
    number: '826'
  },
  { code: 'BE', code3: 'BEL', name: 'Belgien', number: '056' },
  { code: 'BG', code3: 'BGR', name: 'Bulgarien', number: '100' },
  { code: 'DK', code3: 'DNK', name: 'Dänemark', number: '208' },
  { code: 'EE', code3: 'EST', name: 'Estland', number: '233' },
  { code: 'FI', code3: 'FIN', name: 'Finnland', number: '246' },
  { code: 'GR', code3: 'GRC', name: 'Griechenland', number: '300' },
  { code: 'IE', code3: 'IRL', name: 'Irland', number: '372' },
  { code: 'IT', code3: 'ITA', name: 'Italien', number: '380' },
  { code: 'HR', code3: 'HRV', name: 'Kroatien', number: '191' },
  { code: 'LV', code3: 'LVA', name: 'Lettland', number: '428' },
  { code: 'LT', code3: 'LTU', name: 'Litauen', number: '440' },
  { code: 'LU', code3: 'LUX', name: 'Luxemburg', number: '442' },
  { code: 'MT', code3: 'MLT', name: 'Malta', number: '470' },
  { code: 'AT', code3: 'AUT', name: 'Österreich', number: '040' },
  { code: 'PL', code3: 'POL', name: 'Polen', number: '616' },
  { code: 'PT', code3: 'PRT', name: 'Portugal', number: '620' },
  { code: 'RO', code3: 'ROU', name: 'Rumänien', number: '642' },
  { code: 'SE', code3: 'SWE', name: 'Schweden', number: '752' },
  { code: 'SK', code3: 'SVK', name: 'Slowakei', number: '703' },
  { code: 'SI', code3: 'SVN', name: 'Slowenien', number: '705' },
  { code: 'ES', code3: 'ESP', name: 'Spanien', number: '724' },
  { code: 'CZ', code3: 'CZE', name: 'Tschechische Republik', number: '203' },
  { code: 'HU', code3: 'HUN', name: 'Ungarn', number: '348' },
  { code: 'CY', code3: 'CYP', name: 'Zypern', number: '196' },
  { code: 'AD', code3: 'AND', name: 'Andorra', number: '020' },
  { code: 'AF', code3: 'AFG', name: 'Afghanistan', number: '004' },
  { code: 'AL', code3: 'ALB', name: 'Albanien', number: '008' },
  { code: 'DZ', code3: 'DZA', name: 'Algerien', number: '012' },
  { code: 'AS', code3: 'ASM', name: 'Amerikanisch-Samoa', number: '016' },
  { code: 'AO', code3: 'AGO', name: 'Angola', number: '024' },
  { code: 'AI', code3: 'AIA', name: 'Anguilla', number: '660' },
  { code: 'AQ', code3: 'ATA', name: 'Antarktis', number: '010' },
  { code: 'AG', code3: 'ATG', name: 'Antigua und Barbuda', number: '028' },
  { code: 'AR', code3: 'ARG', name: 'Argentinien', number: '032' },
  { code: 'AM', code3: 'ARM', name: 'Armenien', number: '051' },
  { code: 'AW', code3: 'ABW', name: 'Aruba', number: '533' },
  { code: 'AZ', code3: 'AZE', name: 'Aserbaidschan', number: '031' },
  { code: 'AU', code3: 'AUS', name: 'Australien', number: '036' },
  { code: 'BS', code3: 'BHS', name: 'Bahamas', number: '044' },
  { code: 'BH', code3: 'BHR', name: 'Bahrain', number: '048' },
  { code: 'BD', code3: 'BGD', name: 'Bangladesch', number: '050' },
  { code: 'BB', code3: 'BRB', name: 'Barbados', number: '052' },
  { code: 'BY', code3: 'BLR', name: 'Belarus', number: '112' },
  { code: 'BZ', code3: 'BLZ', name: 'Belize', number: '084' },
  { code: 'BJ', code3: 'BEN', name: 'Benin', number: '204' },
  { code: 'BM', code3: 'BMU', name: 'Bermuda', number: '060' },
  { code: 'BT', code3: 'BTN', name: 'Bhutan', number: '064' },
  { code: 'BO', code3: 'BOL', name: 'Bolivien', number: '068' },
  { code: 'BA', code3: 'BIH', name: 'Bosnien und Herzegowina', number: '070' },
  { code: 'BW', code3: 'BWA', name: 'Botsuana', number: '072' },
  { code: 'BV', code3: 'BVT', name: 'Bouvetinsel', number: '074' },
  { code: 'BR', code3: 'BRA', name: 'Brasilien', number: '076' },
  { code: 'IO', code3: 'IOT', name: 'Britisches Territorium im Indischen Ozean', number: '086' },
  { code: 'BN', code3: 'BRN', name: 'Brunei Darussalam', number: '096' },
  { code: 'BF', code3: 'BFA', name: 'Burkina Faso', number: '854' },
  { code: 'BI', code3: 'BDI', name: 'Burundi', number: '108' },
  { code: 'CV', code3: 'CPV', name: 'Cabo Verde', number: '132' },
  { code: 'KY', code3: 'CYM', name: 'Caymaninseln', number: '136' },
  { code: 'CF', code3: 'CAF', name: 'Zentralafrikanische Republik', number: '140' },
  { code: 'TD', code3: 'TCD', name: 'Tschad', number: '148' },
  { code: 'CL', code3: 'CHL', name: 'Chile', number: '152' },
  { code: 'CN', code3: 'CHN', name: 'China', number: '156' },
  { code: 'CX', code3: 'CXR', name: 'Weihnachtsinsel', number: '162' },
  { code: 'CC', code3: 'CCK', name: 'Kokosinseln', number: '166' },
  { code: 'CO', code3: 'COL', name: 'Kolumbien', number: '170' },
  { code: 'KM', code3: 'COM', name: 'Komoren', number: '174' },
  { code: 'CD', code3: 'COD', name: 'Kongo, Demokratische Republik', number: '180' },
  { code: 'CG', code3: 'COG', name: 'Kongo', number: '178' },
  { code: 'CK', code3: 'COK', name: 'Cookinseln', number: '184' },
  { code: 'CR', code3: 'CRI', name: 'Costa Rica', number: '188' },
  { code: 'CI', code3: 'CIV', name: 'Elfenbeinküste', number: '384' },
  { code: 'CU', code3: 'CUB', name: 'Kuba', number: '192' },
  { code: 'CW', code3: 'CUW', name: 'Curaçao', number: '531' },
  { code: 'DJ', code3: 'DJI', name: 'Dschibuti', number: '262' },
  { code: 'DM', code3: 'DMA', name: 'Dominica', number: '212' },
  { code: 'DO', code3: 'DOM', name: 'Dominikanische Republik', number: '214' },
  { code: 'EC', code3: 'ECU', name: 'Ecuador', number: '218' },
  { code: 'EG', code3: 'EGY', name: 'Ägypten', number: '818' },
  { code: 'SV', code3: 'SLV', name: 'El Salvador', number: '222' },
  { code: 'GQ', code3: 'GNQ', name: 'Äquatorialguinea', number: '226' },
  { code: 'ER', code3: 'ERI', name: 'Eritrea', number: '232' },
  { code: 'ET', code3: 'ETH', name: 'Äthiopien', number: '231' },
  { code: 'FK', code3: 'FLK', name: 'Falklandinseln', number: '238' },
  { code: 'FO', code3: 'FRO', name: 'Färöer-Inseln', number: '234' },
  { code: 'FJ', code3: 'FJI', name: 'Fidschi', number: '242' },
  { code: 'GF', code3: 'GUF', name: 'Französisch-Guayana', number: '254' },
  { code: 'PF', code3: 'PYF', name: 'Französisch-Polynesien', number: '258' },
  { code: 'TF', code3: 'ATF', name: 'Französische Süd- und Antarktisgebiete', number: '260' },
  { code: 'GA', code3: 'GAB', name: 'Gabun', number: '266' },
  { code: 'GM', code3: 'GMB', name: 'Gambia', number: '270' },
  { code: 'GE', code3: 'GEO', name: 'Georgien', number: '268' },
  { code: 'GH', code3: 'GHA', name: 'Ghana', number: '288' },
  { code: 'GI', code3: 'GIB', name: 'Gibraltar', number: '292' },
  { code: 'GR', code3: 'GRC', name: 'Griechenland', number: '300' },
  { code: 'GL', code3: 'GRL', name: 'Grönland', number: '304' },
  { code: 'GD', code3: 'GRD', name: 'Grenada', number: '308' },
  { code: 'GP', code3: 'GLP', name: 'Guadeloupe', number: '312' },
  { code: 'GU', code3: 'GUM', name: 'Guam', number: '316' },
  { code: 'GT', code3: 'GTM', name: 'Guatemala', number: '320' },
  { code: 'GG', code3: 'GGY', name: 'Guernsey', number: '831' },
  { code: 'GN', code3: 'GIN', name: 'Guinea', number: '324' },
  { code: 'GW', code3: 'GNB', name: 'Guinea-Bissau', number: '624' },
  { code: 'GY', code3: 'GUY', name: 'Guyana', number: '328' },
  { code: 'HT', code3: 'HTI', name: 'Haiti', number: '332' },
  { code: 'HM', code3: 'HMD', name: 'Heard und McDonaldinseln', number: '334' },
  { code: 'VA', code3: 'VAT', name: 'Heiliger Stuhl', number: '336' },
  { code: 'HN', code3: 'HND', name: 'Honduras', number: '340' },
  { code: 'HK', code3: 'HKG', name: 'Hongkong', number: '344' },
  { code: 'HU', code3: 'HUN', name: 'Ungarn', number: '348' },
  { code: 'IS', code3: 'ISL', name: 'Island', number: '352' },
  { code: 'IN', code3: 'IND', name: 'Indien', number: '356' },
  { code: 'ID', code3: 'IDN', name: 'Indonesien', number: '360' },
  { code: 'IR', code3: 'IRN', name: 'Iran', number: '364' },
  { code: 'IQ', code3: 'IRQ', name: 'Irak', number: '368' },
  { code: 'IE', code3: 'IRL', name: 'Irland', number: '372' },
  { code: 'IM', code3: 'IMN', name: 'Isle of Man', number: '833' },
  { code: 'IL', code3: 'ISR', name: 'Israel', number: '376' },
  { code: 'IT', code3: 'ITA', name: 'Italien', number: '380' },
  { code: 'JM', code3: 'JAM', name: 'Jamaika', number: '388' },
  { code: 'JP', code3: 'JPN', name: 'Japan', number: '392' },
  { code: 'JE', code3: 'JEY', name: 'Jersey', number: '832' },
  { code: 'JO', code3: 'JOR', name: 'Jordanien', number: '400' },
  { code: 'KZ', code3: 'KAZ', name: 'Kasachstan', number: '398' },
  { code: 'KE', code3: 'KEN', name: 'Kenia', number: '404' },
  { code: 'KI', code3: 'KIR', name: 'Kiribati', number: '296' },
  { code: 'KP', code3: 'PRK', name: 'Korea, Demokratische Volksrepublik', number: '408' },
  { code: 'KR', code3: 'KOR', name: 'Korea, Republik', number: '410' },
  { code: 'KW', code3: 'KWT', name: 'Kuwait', number: '414' },
  { code: 'KG', code3: 'KGZ', name: 'Kirgisistan', number: '417' },
  { code: 'LA', code3: 'LAO', name: 'Laos', number: '418' },
  { code: 'LV', code3: 'LVA', name: 'Lettland', number: '428' },
  { code: 'LB', code3: 'LBN', name: 'Libanon', number: '422' },
  { code: 'LS', code3: 'LSO', name: 'Lesotho', number: '426' },
  { code: 'LR', code3: 'LBR', name: 'Liberia', number: '430' },
  { code: 'LY', code3: 'LBY', name: 'Libyen', number: '434' },
  { code: 'LI', code3: 'LIE', name: 'Liechtenstein', number: '438' },
  { code: 'LT', code3: 'LTU', name: 'Litauen', number: '440' },
  { code: 'LU', code3: 'LUX', name: 'Luxemburg', number: '442' },
  { code: 'MO', code3: 'MAC', name: 'Macao', number: '446' },
  { code: 'MG', code3: 'MDG', name: 'Madagaskar', number: '450' },
  { code: 'MW', code3: 'MWI', name: 'Malawi', number: '454' },
  { code: 'MY', code3: 'MYS', name: 'Malaysia', number: '458' },
  { code: 'MV', code3: 'MDV', name: 'Malediven', number: '462' },
  { code: 'ML', code3: 'MLI', name: 'Mali', number: '466' },
  { code: 'MT', code3: 'MLT', name: 'Malta', number: '470' },
  { code: 'MH', code3: 'MHL', name: 'Marshallinseln', number: '584' },
  { code: 'MQ', code3: 'MTQ', name: 'Martinique', number: '474' },
  { code: 'MR', code3: 'MRT', name: 'Mauretanien', number: '478' },
  { code: 'MU', code3: 'MUS', name: 'Mauritius', number: '480' },
  { code: 'YT', code3: 'MYT', name: 'Mayotte', number: '175' },
  { code: 'MX', code3: 'MEX', name: 'Mexiko', number: '484' },
  { code: 'FM', code3: 'FSM', name: 'Mikronesien, Föderierte Staaten von', number: '583' },
  { code: 'MD', code3: 'MDA', name: 'Moldau, Republik', number: '498' },
  { code: 'MC', code3: 'MCO', name: 'Monaco', number: '492' },
  { code: 'MN', code3: 'MNG', name: 'Mongolei', number: '496' },
  { code: 'ME', code3: 'MNE', name: 'Montenegro', number: '499' },
  { code: 'MS', code3: 'MSR', name: 'Montserrat', number: '500' },
  { code: 'MA', code3: 'MAR', name: 'Marokko', number: '504' },
  { code: 'MZ', code3: 'MOZ', name: 'Mosambik', number: '508' },
  { code: 'MM', code3: 'MMR', name: 'Myanmar', number: '104' },
  { code: 'NA', code3: 'NAM', name: 'Namibia', number: '516' },
  { code: 'NR', code3: 'NRU', name: 'Nauru', number: '520' },
  { code: 'NP', code3: 'NPL', name: 'Nepal', number: '524' },
  { code: 'NL', code3: 'NLD', name: 'Niederlande', number: '528' },
  { code: 'NC', code3: 'NCL', name: 'Neukaledonien', number: '540' },
  { code: 'NZ', code3: 'NZL', name: 'Neuseeland', number: '554' },
  { code: 'NI', code3: 'NIC', name: 'Nicaragua', number: '558' },
  { code: 'NE', code3: 'NER', name: 'Niger', number: '562' },
  { code: 'NG', code3: 'NGA', name: 'Nigeria', number: '566' },
  { code: 'NU', code3: 'NIU', name: 'Niue', number: '570' },
  { code: 'NF', code3: 'NFK', name: 'Norfolkinsel', number: '574' },
  { code: 'MK', code3: 'MKD', name: 'Nordmazedonien', number: '807' },
  { code: 'MP', code3: 'MNP', name: 'Nördliche Marianen', number: '580' },
  { code: 'NO', code3: 'NOR', name: 'Norwegen', number: '578' },
  { code: 'OM', code3: 'OMN', name: 'Oman', number: '512' },
  { code: 'PK', code3: 'PAK', name: 'Pakistan', number: '586' },
  { code: 'PW', code3: 'PLW', name: 'Palau', number: '585' },
  { code: 'PS', code3: 'PSE', name: 'Palästinensisches Territorium, besetzt', number: '275' },
  { code: 'PA', code3: 'PAN', name: 'Panama', number: '591' },
  { code: 'PG', code3: 'PNG', name: 'Papua-Neuguinea', number: '598' },
  { code: 'PY', code3: 'PRY', name: 'Paraguay', number: '600' },
  { code: 'PE', code3: 'PER', name: 'Peru', number: '604' },
  { code: 'PH', code3: 'PHL', name: 'Philippinen', number: '608' },
  { code: 'PN', code3: 'PCN', name: 'Pitcairn', number: '612' },
  { code: 'QA', code3: 'QAT', name: 'Katar', number: '634' },
  { code: 'RE', code3: 'REU', name: 'Réunion', number: '638' },
  { code: 'RU', code3: 'RUS', name: 'Russische Föderation', number: '643' },
  { code: 'RW', code3: 'RWA', name: 'Ruanda', number: '646' },
  { code: 'BL', code3: 'BLM', name: 'Saint-Barthélemy', number: '652' },
  { code: 'SH', code3: 'SHN', name: 'St. Helena, Ascension und Tristan da Cunha', number: '654' },
  { code: 'KN', code3: 'KNA', name: 'St. Kitts und Nevis', number: '659' },
  { code: 'LC', code3: 'LCA', name: 'St. Lucia', number: '662' },
  { code: 'MF', code3: 'MAF', name: 'Saint-Martin', number: '663' },
  { code: 'PM', code3: 'SPM', name: 'St. Pierre und Miquelon', number: '666' },
  { code: 'VC', code3: 'VCT', name: 'St. Vincent und die Grenadinen', number: '670' },
  { code: 'WS', code3: 'WSM', name: 'Samoa', number: '882' },
  { code: 'SM', code3: 'SMR', name: 'San Marino', number: '674' },
  { code: 'ST', code3: 'STP', name: 'São Tomé und Príncipe', number: '678' },
  { code: 'SA', code3: 'SAU', name: 'Saudi-Arabien', number: '682' },
  { code: 'SN', code3: 'SEN', name: 'Senegal', number: '686' },
  { code: 'RS', code3: 'SRB', name: 'Serbien', number: '688' },
  { code: 'SC', code3: 'SYC', name: 'Seychellen', number: '690' },
  { code: 'SL', code3: 'SLE', name: 'Sierra Leone', number: '694' },
  { code: 'SG', code3: 'SGP', name: 'Singapur', number: '702' },
  { code: 'SX', code3: 'SXM', name: 'Sint Maarten', number: '534' },
  { code: 'SK', code3: 'SVK', name: 'Slowakei', number: '703' },
  { code: 'SI', code3: 'SVN', name: 'Slowenien', number: '705' },
  { code: 'SB', code3: 'SLB', name: 'Salomonen', number: '090' },
  { code: 'SO', code3: 'SOM', name: 'Somalia', number: '706' },
  { code: 'ZA', code3: 'ZAF', name: 'Südafrika', number: '710' },
  { code: 'GS', code3: 'SGS', name: 'Südgeorgien und die Südlichen Sandwichinseln', number: '239' },
  { code: 'SS', code3: 'SSD', name: 'Südsudan', number: '728' },
  { code: 'ES', code3: 'ESP', name: 'Spanien', number: '724' },
  { code: 'LK', code3: 'LKA', name: 'Sri Lanka', number: '144' },
  { code: 'SD', code3: 'SDN', name: 'Sudan', number: '729' },
  { code: 'SR', code3: 'SUR', name: 'Suriname', number: '740' },
  { code: 'SJ', code3: 'SJM', name: 'Svalbard und Jan Mayen', number: '744' },
  { code: 'SE', code3: 'SWE', name: 'Schweden', number: '752' },
  { code: 'CH', code3: 'CHE', name: 'Schweiz', number: '756' },
  { code: 'SY', code3: 'SYR', name: 'Syrien', number: '760' },
  { code: 'TW', code3: 'TWN', name: 'Taiwan', number: '158' },
  { code: 'TJ', code3: 'TJK', name: 'Tadschikistan', number: '762' },
  { code: 'TZ', code3: 'TZA', name: 'Tansania, Vereinigte Republik', number: '834' },
  { code: 'TH', code3: 'THA', name: 'Thailand', number: '764' },
  { code: 'TL', code3: 'TLS', name: 'Timor-Leste', number: '626' },
  { code: 'TG', code3: 'TGO', name: 'Togo', number: '768' },
  { code: 'TK', code3: 'TKL', name: 'Tokelau', number: '772' },
  { code: 'TO', code3: 'TON', name: 'Tonga', number: '776' },
  { code: 'TT', code3: 'TTO', name: 'Trinidad und Tobago', number: '780' },
  { code: 'TN', code3: 'TUN', name: 'Tunesien', number: '788' },
  { code: 'TR', code3: 'TUR', name: 'Türkei', number: '792' },
  { code: 'TM', code3: 'TKM', name: 'Turkmenistan', number: '795' },
  { code: 'TC', code3: 'TCA', name: 'Turks- und Caicosinseln', number: '796' },
  { code: 'TV', code3: 'TUV', name: 'Tuvalu', number: '798' },
  { code: 'UG', code3: 'UGA', name: 'Uganda', number: '800' },
  { code: 'UA', code3: 'UKR', name: 'Ukraine', number: '804' },
  { code: 'AE', code3: 'ARE', name: 'Vereinigte Arabische Emirate', number: '784' },
  { code: 'GB', code3: 'GBR', name: 'Vereinigtes Königreich', number: '826' },
  { code: 'UM', code3: 'UMI', name: 'United States Minor Outlying Islands', number: '581' },
  { code: 'US', code3: 'USA', name: 'Vereinigte Staaten von Amerika', number: '840' },
  { code: 'UY', code3: 'URY', name: 'Uruguay', number: '858' },
  { code: 'UZ', code3: 'UZB', name: 'Usbekistan', number: '860' },
  { code: 'VU', code3: 'VUT', name: 'Vanuatu', number: '548' },
  { code: 'VE', code3: 'VEN', name: 'Venezuela', number: '862' },
  { code: 'VN', code3: 'VNM', name: 'Vietnam', number: '704' },
  { code: 'VG', code3: 'VGB', name: 'Britische Jungferninseln', number: '092' },
  { code: 'VI', code3: 'VIR', name: 'Amerikanische Jungferninseln', number: '850' },
  { code: 'WF', code3: 'WLF', name: 'Wallis und Futuna', number: '876' },
  { code: 'EH', code3: 'ESH', name: 'Westsahara', number: '732' },
  { code: 'YE', code3: 'YEM', name: 'Jemen', number: '887' },
  { code: 'ZM', code3: 'ZMB', name: 'Sambia', number: '894' },
  { code: 'ZW', code3: 'ZWE', name: 'Simbabwe', number: '716' }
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
