// a function that checks if values of an array exist inside another array
function isSubset<T>(subset: T[], superset: T[]): boolean {
    return subset.every(value => superset.includes(value));
  }
export default isSubset