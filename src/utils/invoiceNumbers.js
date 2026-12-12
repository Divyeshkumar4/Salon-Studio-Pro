// A register belongs to one browser, never to an exported salon backup.
const REGISTER_KEY = 'salon_invoice_register_v1';
const tagPattern = /^[A-Z0-9]{7}$/;

function newTag() {
  const bytes = new Uint32Array(2);
  globalThis.crypto.getRandomValues(bytes);
  return (bytes[0] * 16 + (bytes[1] & 15)).toString(36).toUpperCase().padStart(7, '0');
}

function readRegister(storage) {
  let saved;
  try { saved = JSON.parse(storage.getItem(REGISTER_KEY)); } catch { /* start a new series */ }
  if (typeof saved?.tag === 'string' && tagPattern.test(saved.tag) && Number.isSafeInteger(saved.INV) && saved.INV >= 0 &&
      Number.isSafeInteger(saved.OFF) && saved.OFF >= 0) return saved;
  const register = { tag: newTag(), INV: 0, OFF: 0 };
  storage.setItem(REGISTER_KEY, JSON.stringify(register));
  return register;
}

export function getOrCreateDeviceTag(storage = localStorage) {
  return readRegister(storage).tag;
}

export function formatOfflineBillNo(tag, seq) {
  return `OFF-${tag}-${String(seq).padStart(4, '0')}`;
}

function reserve(register, snapshot, kind) {
  const prefix = `${kind}-${register.tag}-`;
  let last = register[kind];
  for (const sale of snapshot.sales || []) {
    for (const ref of [sale?.billNo, sale?.provisionalBillNo]) {
      if (typeof ref !== 'string' || !ref.startsWith(prefix)) continue;
      const number = Number(ref.slice(prefix.length));
      if (Number.isSafeInteger(number)) last = Math.max(last, number);
    }
  }
  if (!Number.isSafeInteger(last + 1)) throw new Error('Invoice series exhausted');
  register[kind] = last + 1;
  return kind === 'OFF' ? formatOfflineBillNo(register.tag, last + 1) : prefix + String(last + 1).padStart(4, '0');
}

export function createInvoiceRegister() {
  let temporary;
  return {
    // Serialize the local read, validation and write. No network calls here.
    // On older browsers each tab gets its own series, while still reading
    // the latest on-disk balances before checkout.
    checkout(commit) {
      if (!globalThis.navigator?.locks?.request) return commit(globalThis.localStorage, false);
      return navigator.locks.request('salon-local-checkout', async () => {
        // The lock and localStorage use separate browser services. Give queued
        // storage notifications a turn before reading another tab's register.
        await new Promise(resolve => setTimeout(resolve, 0));
        const result = commit(globalThis.localStorage, true);
        // Keep the lock through the committing task so the next tab doesn't
        // see the reserved invoice counter ahead of its associated sale.
        await new Promise(resolve => setTimeout(resolve, 0));
        return result;
      });
    },
    issue(snapshot, provisional, storage) {
      const kind = provisional ? 'OFF' : 'INV';
      if (storage) {
        try {
          const register = readRegister(storage);
          const ref = reserve(register, snapshot, kind);
          // Persist before returning. A void, crash or import cannot rewind this counter.
          storage.setItem(REGISTER_KEY, JSON.stringify(register));
          return ref;
        } catch { /* Never print an unreserved number from a shared slot. */ }
      }
      temporary ??= { tag: newTag(), INV: 0, OFF: 0 };
      return reserve(temporary, snapshot, kind);
    },
  };
}

export const isProvisionalBill = sale => /^OFF-[A-Z0-9]+-\d+$/.test(sale?.billNo);

export function reconcileAllocatedBillNo(sales, clientBillId, billNo, seqNum) {
  if (!clientBillId || !Number.isSafeInteger(seqNum) || seqNum < 1 ||
      billNo !== 'INV-' + String(seqNum).padStart(4, '0')) return sales;
  const index = sales.findIndex(sale => sale?.id === clientBillId);
  const current = sales[index];
  if (!isProvisionalBill(current) || sales.some(sale => sale?.billNo === billNo)) return sales;
  const next = sales.slice();
  next[index] = { ...current, provisionalBillNo: current.billNo, billNo };
  return next;
}
