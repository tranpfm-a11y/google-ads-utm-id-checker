// Split before decoding so an encoded ampersand cannot introduce a parameter.
function decodePart(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    return null;
  }
}

export function checkSuffix(campaignId, suffix) {
  let rawValue;
  for (const pair of (suffix || '').replace(/^\?/, '').split('&')) {
    const separator = pair.indexOf('=');
    const key = separator < 0 ? pair : pair.slice(0, separator);
    if (decodePart(key) !== 'utm_id') continue;
    if (rawValue !== undefined) return { status: 'REVIEW', reason: 'duplicate utm_id' };
    rawValue = separator < 0 ? '' : pair.slice(separator + 1);
  }

  if (rawValue === undefined) return { status: 'SKIP' };
  if (rawValue === '{campaignid}') return { status: 'PASS' };

  const value = decodePart(rawValue);
  if (!value || !/^[0-9]+$/.test(value)) {
    return { status: 'REVIEW', reason: 'unresolved utm_id' };
  }
  // Compare decimal strings to preserve long IDs and leading zeros.
  if (value === String(campaignId)) return { status: 'PASS' };
  return { status: 'MISMATCH', value };
}
