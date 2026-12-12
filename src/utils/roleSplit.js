import teamFields from './teamFields.json' with { type: 'json' };

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// Unknown keys and object-valued "scalar" fields stay private, including on nested bill lines.
function project(value, shape) {
  if (Array.isArray(shape)) {
    return Array.isArray(value) ? value.filter(isObject).map((row) => project(row, shape[0])) : undefined;
  }
  if (!isObject(value)) return undefined;
  if (shape === 'stamps') {
    return Object.fromEntries(Object.entries(value).filter(([id, stamp]) =>
      !['__proto__', 'constructor', 'prototype'].includes(id) && typeof stamp === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(stamp)));
  }
  const result = {};
  for (const key of (shape._ || '').split(' ').filter(Boolean)) {
    if (Object.hasOwn(value, key) && (value[key] === null || ['boolean', 'number', 'string'].includes(typeof value[key]))) {
      result[key] = value[key];
    }
  }
  for (const [key, child] of Object.entries(shape)) {
    if (key === '_' || !Object.hasOwn(value, key)) continue;
    const projected = project(value[key], child);
    if (projected !== undefined) result[key] = projected;
  }
  return result;
}

export function partitionSalonPayloadForTeam(salonData) {
  if (!isObject(salonData)) throw new TypeError('A complete salon record is required.');
  return { teamPayload: project(salonData, teamFields), privatePayload: structuredClone(salonData) };
}

// Keep the original in the owner vault so fields introduced by later app versions survive.
// The roster/order of shared rows follows the floor copy. Match private fields by stable
// identity so reordering the menu cannot attach one service's recipe to another.
function rowKey(row) {
  if (row.id != null) return JSON.stringify(['id', row.id]);
  if (row.serviceId != null) return JSON.stringify(['item', row.serviceId, row.lengthKey, row.densityKey, row.staffId]);
  if (row.staffId != null) return JSON.stringify(['split', row.staffId]);
  return null;
}

function restorePrivate(team, original, shape) {
  if (Array.isArray(shape)) {
    const groups = new Map();
    for (const row of Array.isArray(original) ? original.filter(isObject) : []) {
      const key = rowKey(row);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    return team.map((row) => restorePrivate(row, groups.get(rowKey(row))?.shift(), shape[0]));
  }
  if (shape === 'stamps') return team;
  const result = isObject(original) ? { ...original } : {};
  const previous = project(result, shape);
  for (const key of Object.keys(previous)) delete result[key];
  for (const [key, value] of Object.entries(team)) {
    result[key] = shape[key] ? restorePrivate(value, original?.[key], shape[key]) : value;
  }
  return result;
}

export function recombineOwnerSalonData(teamPayload, privatePayload) {
  if (!isObject(teamPayload) || !isObject(privatePayload)) throw new TypeError('Both floor and owner records are required.');
  return restorePrivate(project(teamPayload, teamFields), structuredClone(privatePayload), teamFields);
}
