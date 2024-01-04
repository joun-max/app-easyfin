import {
  isDate,
  isEmptyObject,
  isObject,
  hasOwnProperty,
  makeObjectWithoutPrototype
} from './hepler';

const diff = (lhs, rhs) => {
  console.log('lhs', lhs);
  console.log('rhs', rhs);
  if (lhs === rhs) return {}; // equal return no diff
  console.log('11111111');
  if (!isObject(lhs) || !isObject(rhs)) return rhs; // return updated rhs
  console.log('2222222');

  const deletedValues = Object.keys(lhs).reduce((acc, key) => {
    if (!hasOwnProperty(rhs, key)) {
      acc[key] = undefined;
    }
    return acc;
  }, makeObjectWithoutPrototype());
  console.log('33333333');

  if (isDate(lhs) || isDate(rhs)) {
    if (lhs.valueOf() == rhs.valueOf()) return {};
    return rhs;
  }
  console.log('444444');

  if (hasOwnProperty(lhs, '@type')) {
    // If the parent object has the key '@type', check if any properties change
    const propertiesChanged = Object.keys(lhs).some((key) => {
      if (key !== '@type' && !hasOwnProperty(rhs, key)) {
        return true; // Property is missing in rhs
      }
      return !isEqual(lhs[key], rhs[key]);
    });
    console.log('5555555');

    if (propertiesChanged) {
      return { ...rhs }; // Include the entire parent object
    }

    return {}; // No changes in properties, so return no diff
  }
  console.log('6666666');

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
    console.log('77777777');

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
