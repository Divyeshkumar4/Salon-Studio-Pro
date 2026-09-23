/**
 * Security & Input Sanitization Utilities
 * Hardens against Cross-Site Scripting (XSS), CSV Formula Injection, and Prototype Pollution.
 */

/**
 * Escapes HTML control characters to prevent Cross-Site Scripting (XSS).
 * Safe for interpolating user data into HTML contexts (print slips, modals, reports).
 * @param {*} str - Raw string or value
 * @returns {string} HTML-escaped string
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sanitizes a cell value for safe CSV export (OWASP CSV Injection Defense).
 * Neutralizes spreadsheet formula execution triggers (=, +, -, @, \t, \r, %)
 * by prepending a single quote (') so Microsoft Excel, Google Sheets,
 * and LibreOffice treat the value strictly as plain text.
 * @param {*} val - Cell value
 * @returns {string} Quoted, sanitized CSV cell string
 */
export function sanitizeCsvCell(val) {
  if (val === null || val === undefined) return '""';
  let str = String(val);

  // Strip dangerous ASCII control characters (0x00-0x08, 0x0B, 0x0C, 0x0E-0x1F, 0x7F)
  str = str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // If cell starts with formula trigger characters, neutralize it with a single quote prefix
  if (/^[=\+\-@\t\r%]/.test(str)) {
    str = "'" + str;
  }

  // Quote and escape double quotes per RFC 4180
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Recursively strips prototype-poisoning keys (__proto__, constructor, prototype)
 * from any parsed JavaScript object or array.
 * @param {*} obj - Untrusted object tree
 * @returns {*} Sanitized object tree
 */
export function sanitizeObjectTree(obj) {
  if (!obj || typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map(sanitizeObjectTree);
  }

  const clean = {};
  for (const key of Object.keys(obj)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      continue;
    }
    clean[key] = sanitizeObjectTree(obj[key]);
  }
  return clean;
}

/**
 * Parses JSON with prototype-pollution reviver defense.
 * Drops __proto__, constructor, and prototype properties during parsing.
 * @param {string} jsonStr - JSON text
 * @returns {*} Parsed and sanitized object
 */
export function jsonParseSecure(jsonStr) {
  if (typeof jsonStr !== 'string') return null;
  const parsed = JSON.parse(jsonStr, (key, value) => {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return undefined;
    }
    return value;
  });
  return sanitizeObjectTree(parsed);
}
