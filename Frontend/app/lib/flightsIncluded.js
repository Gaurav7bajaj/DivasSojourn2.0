/** True when a trip's inclusions list flights as part of the package. */
export function tripIncludesFlights(inclusions) {
  if (!Array.isArray(inclusions)) return false;
  return inclusions.some((line) => /\bflights?\b/i.test(String(line || "")));
}
