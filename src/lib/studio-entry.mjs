/** @param {string | undefined} value */
export function isStudioEntry(value) {
  return typeof value === "string" && /^(?:admin[0-9]+|[a-z0-9][a-z0-9-]{15,79})$/.test(value);
}
