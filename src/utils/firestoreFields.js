// Firestore REST tags every value with its type: { stringValue: "…" }, { mapValue: { fields } }, { arrayValue: { values } }, …
function decode(value) {
  if ("mapValue" in value) return decodeFields(value.mapValue.fields);
  if ("arrayValue" in value) return (value.arrayValue.values ?? []).map(decode);
  if ("integerValue" in value) return Number(value.integerValue);
  if ("nullValue" in value) return null;
  return Object.values(value)[0]; // stringValue, booleanValue, doubleValue, timestampValue
}
export const decodeFields = (fields = {}) => Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, decode(value)]));
