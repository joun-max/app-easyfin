import {
  isDate,
  isEmptyObject,
  isObject,
  hasOwnProperty,
  makeObjectWithoutPrototype
} from './hepler';

const diff = (lhs, rhs) => {
  // debugger;
  if (lhs === rhs) return {}; // equal return no diff

  if (!isObject(lhs) || !isObject(rhs)) return rhs; // return updated rhs

  const deletedValues = Object.keys(lhs).reduce((acc, key) => {
    if (!hasOwnProperty(rhs, key)) {
      acc[key] = undefined;
    }
    return acc;
  }, makeObjectWithoutPrototype());

  if (isDate(lhs) || isDate(rhs)) {
    if (lhs.valueOf() == rhs.valueOf()) return {};
    return rhs;
  }

  if (hasOwnProperty(lhs, '@type')) {
    // If the object has the key '@type', include the entire object if any values change
    const valuesChanged = Object.keys(lhs).some((key) => {
      return !isEqual(lhs[key], rhs[key]);
    });

    if (valuesChanged) {
      return { ...rhs }; // Include the entire object
    }

    // return {}; // No changes in values, so return no diff
  }

  // if (hasOwnProperty(lhs, '@type')) {
  //   // If the parent object has the key '@type', include the entire parent object if any properties change
  //   const propertiesChanged = Object.keys(lhs).some((key) => {
  //     console.log("wwwwwwwwwww",key)
  //     return key !== '@type' && !isEqual(lhs[key], rhs[key]);
  //   });

  //   if (propertiesChanged) {
  //     return { ...rhs }; // Include the entire parent object
  //   }

  //   return {}; // No changes in properties, so return no diff
  // }

  if (hasOwnProperty(lhs, 'loanListCapture')) {
    return { ...rhs };
  }

  return Object.keys(rhs).reduce((acc, key) => {
    if (!hasOwnProperty(lhs, key)) {
      acc[key] = rhs[key]; // return added r key
      return acc;
    }

    const difference = diff(lhs[key], rhs[key]);

    // If the difference is empty, and the lhs is an empty object or the rhs is not an empty object
    if (
      isEmptyObject(difference) &&
      !isDate(difference) &&
      (isEmptyObject(lhs[key]) || !isEmptyObject(rhs[key]))
    )
      return acc; // return no diff

    // // Check if the property is an array and the length changes
    // if (Array.isArray(lhs[key]) && Array.isArray(rhs[key]) && lhs[key].length !== rhs[key].length) {
    //   acc[key] = rhs[key]; // return updated array
    //   return acc;
    // }

    acc[key] = difference; // return updated key
    return acc; // return updated key
  }, deletedValues);

  // Helper function to check deep equality
  function isEqual(value1, value2) {
    if (isObject(value1) && isObject(value2)) {
      return Object.keys(value1).every((key) => isEqual(value1[key], value2[key]));
    }
    return value1 === value2;
  }
};

export default diff;





/*
import { isDate, isEmptyObject, isObject, hasOwnProperty, makeObjectWithoutPrototype } from './utils.js';

const diff = (lhs, rhs) => {
  if (lhs === rhs) return {}; // equal return no diff

  if (!isObject(lhs) || !isObject(rhs)) return rhs; // return updated rhs

  const deletedValues = Object.keys(lhs).reduce((acc, key) => {
    if (!hasOwnProperty(rhs, key)) {
      acc[key] = undefined;
    }
    return acc;
  }, makeObjectWithoutPrototype());

  if (isDate(lhs) || isDate(rhs)) {
    if (lhs.valueOf() == rhs.valueOf()) return {};
    return rhs;
  }

  if (Array.isArray(lhs) && Array.isArray(rhs)) {
    // If both lhs and rhs are arrays, compare them element by element
    const changes = lhs.reduce((acc, val, index) => {
      const difference = diff(lhs[index], rhs[index]);
      if (!isEmptyObject(difference)) {
        acc[index] = difference;
      }
      return acc;
    }, makeObjectWithoutPrototype());

    if (Object.keys(changes).length > 0) {
      return changes;
    }

    return {}; // No changes in array elements, so return no diff
  }

  if (hasOwnProperty(lhs, '@type')) {
    // If the object has the key '@type', include the entire object if any values change
    const valuesChanged = Object.keys(lhs).some(key => {
      return !isEqual(lhs[key], rhs[key]);
    });

    if (valuesChanged) {
      return { ...lhs }; // Include the entire object
    }

    return {}; // No changes in values, so return no diff
  }

  return Object.keys(rhs).reduce((acc, key) => {
    if (!hasOwnProperty(lhs, key)) {
      acc[key] = rhs[key]; // return added r key
      return acc;
    }

    const difference = diff(lhs[key], rhs[key]);

    // If the difference is empty, and the lhs is an empty object or the rhs is not an empty object
    if (isEmptyObject(difference) && !isDate(difference) && (isEmptyObject(lhs[key]) || !isEmptyObject(rhs[key])))
      return acc; // return no diff

    acc[key] = difference // return updated key
    return acc; // return updated key
  }, deletedValues);

  // Helper function to check deep equality
  function isEqual(value1, value2) {
    if (isObject(value1) && isObject(value2)) {
      return Object.keys(value1).every(key => isEqual(value1[key], value2[key]));
    }
    return value1 === value2;
  }
};

export default diff;
*/
