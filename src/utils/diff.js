import {
  isDate,
  isEmptyObject,
  isObject,
  hasOwnProperty,
  makeObjectWithoutPrototype
} from './hepler';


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

  // If lhs has the key '@type', include the entire object if any values change
  if (hasOwnProperty(lhs, '@type')) {
    const valuesChanged = Object.keys(lhs).some((key) => {
      return !isEqual(lhs[key], rhs[key]);
    });

    if (valuesChanged) {
      return rhs; // Return the entire "rhs" object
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
    if (
      isEmptyObject(difference) &&
      !isDate(difference) &&
      (isEmptyObject(lhs[key]) || !isEmptyObject(rhs[key]))
    )
      return acc; // return no diff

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
