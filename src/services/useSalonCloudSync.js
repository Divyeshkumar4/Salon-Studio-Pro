import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { defaultSalonData } from '../data/defaultSalonData.js';
import { isSupabaseConfigured, supabase } from '../utils/supabaseClient.js';
import { clearRecovery, recoveryAccount, recoveryLanding, rememberRecovery } from '../utils/passwordRecovery.js';
import {
  allocateSalonBillNo, billingSalonFor, isProvisionalBill, reconcileAllocatedBillNo,
  clearPendingWholeBlobOps, drainOutbox, enqueueOp, getLastCloudWriteUpdatedAt,
  insertHotRow, loadCloudSalonData, loadLastCloudSync, resolveHydration,
  retryDeadLetterOps, saveCloudSalonData, saveLastCloudSync, saveLastGoodSnapshot,
  stableSalonFingerprint,
} from './dataAccess.js';

export function useSalonCloudSync(snapshot, setSalonData, persistLocal, warn, sample = false) {
  const salonData = sample ? defaultSalonData : snapshot;
  const [currentUser, setCurrentUser] = useState(null);
  const [recoveryPending, setRecoveryPending] = useState(() => isSupabaseConfigured && Boolean(recoveryLanding() || recoveryAccount()));
  const verifiedRecoveryId = useRef(null);
  const [recoveryVerified, setRecoveryVerified] = useState(false);
  const [syncStatus, setSyncStatus] = useState('synced');
  const [syncConflict, setSyncConflict] = useState(null);
  const [readyUser, setReadyUser] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const activeId = useRef(null);
  const generation = useRef(0);
  const ready = useRef(null);
  const latest = useRef(salonData);
  const [lastUploaded, setLastUploaded] = useState('');
  const writeSequence = useRef(0);
  const comparedRevision = useRef(null);
  const lostWriteRace = useRef(false);
  latest.current = salonData;

  const pause = useCallback(() => {
    generation.current++;
    ready.current = null;
    setReadyUser(null);
  }, []);

  const recheck = useCallback(() => {
    pause();
    setSyncConflict(null);
    setAttempt((n) => n + 1);
  }, [pause]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let live = true;
    let receivedAuthEvent = false;
    const applySession = (session, event) => {
      if (!live) return;
      const user = session?.user || null;
      if (event === 'PASSWORD_RECOVERY' && user?.id) rememberRecovery(user.id);
      if (event === 'SIGNED_OUT' || (user && recoveryAccount() && recoveryAccount() !== user.id)) clearRecovery();
      const recovering = Boolean(user && recoveryAccount() === user.id);
      if (event === 'PASSWORD_RECOVERY' || activeId.current !== (user?.id || null)) {
        pause();
        setLastUploaded('');
        comparedRevision.current = null;
        lostWriteRace.current = false;
        setSyncConflict(null);
        activeId.current = user?.id || null;
        setSyncStatus(user ? 'syncing' : 'synced');
      }
      verifiedRecoveryId.current = recovering ? user.id : null;
      setRecoveryVerified(recovering);
      setRecoveryPending(recovering || recoveryLanding());
      setCurrentUser(user);
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      receivedAuthEvent = true;
      applySession(session, event);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!receivedAuthEvent) applySession(data?.session);
    }).catch(() => { if (live && !receivedAuthEvent) setSyncStatus('error'); });
    return () => { live = false; subscription.unsubscribe(); };
  }, [pause]);

  const isCurrent = (id, version) => Boolean(id) && activeId.current === id && generation.current === version;
  const markReady = useCallback((id) => {
    lostWriteRace.current = false;
    ready.current = id;
    setReadyUser(id);
    setSyncStatus('synced');
  }, []);

  const remember = useCallback((id, snapshot, updatedAt) => {
    comparedRevision.current = { exists: true, updatedAt: updatedAt ?? null };
    setLastUploaded(JSON.stringify(snapshot));
    saveLastCloudSync(null, { userId: id, updatedAt, fingerprint: stableSalonFingerprint(snapshot) });
    clearPendingWholeBlobOps(null, id);
  }, []);

  const drain = useCallback(async (id, version) => {
    if (!isCurrent(id, version)) return;
    return drainOutbox(null, async (op) => {
      if (!isCurrent(id, version)) throw new Error('Account changed during sync.');
      if (op.table === 'user_salons') {
        const snapshot = latest.current;
        if (!comparedRevision.current || !persistLocal(snapshot) ||
          !await saveCloudSalonData(id, snapshot, 'pro', comparedRevision.current)) throw new Error('Sync deferred.');
      } else {
        const result = await insertHotRow(op.table, op.row, id, { enqueueOnFailure: false });
        if (result?.queued) throw new Error('Offline.');
      }
    }, { userId: id });
  }, [persistLocal]);

  const upload = useCallback(async (id, version) => {
    if (!isCurrent(id, version)) return false;
    const sequence = ++writeSequence.current;
    const snapshot = latest.current;
    setSyncStatus('syncing');
    try {
      if (!persistLocal(snapshot)) throw new Error('Device save failed.');
      if (!comparedRevision.current || !await saveCloudSalonData(id, snapshot, 'pro', comparedRevision.current)) throw new Error('Cloud save deferred.');
      if (!isCurrent(id, version) || sequence !== writeSequence.current) return false;
      remember(id, snapshot, getLastCloudWriteUpdatedAt(id) || new Date().toISOString());
      setSyncConflict(null);
      markReady(id);
      await drain(id, version);
      return true;
    } catch (error) {
      if (isCurrent(id, version) && sequence === writeSequence.current) {
        if (error?.code === 'SALON_CLOUD_CHANGED') {
          lostWriteRace.current = true;
          recheck();
          return false;
        }
        enqueueOp(null, { opId: 'whole-blob-' + id, table: 'user_salons', userId: id });
        setSyncStatus('error');
      }
      return false;
    }
  }, [drain, markReady, persistLocal, recheck, remember]);

  const accept = useCallback((id, record) => {
    if (!record?.salonData || activeId.current !== id) return false;
    if (!saveLastGoodSnapshot(null, latest.current)) {
      throw new Error('The device could not save a recovery copy. Free some storage before restoring.');
    }
    if (!persistLocal(record.salonData)) throw new Error('The device could not save the restored salon.');
    latest.current = record.salonData;
    setSalonData(record.salonData);
    remember(id, record.salonData, record.updatedAt);
    setSyncConflict(null);
    markReady(id);
    return true;
  }, [markReady, persistLocal, remember, setSalonData]);

  const userId = sample || recoveryPending ? null : currentUser?.id;
  const billingSalonId = userId ? billingSalonFor(currentUser) : null;
  useEffect(() => {
    if (!userId) return;
    const version = ++generation.current;
    setSyncStatus('syncing');
    const compare = async () => {
      try {
        const record = await loadCloudSalonData(userId);
        if (!isCurrent(userId, version)) return;
        comparedRevision.current = { exists: Boolean(record), updatedAt: record?.updatedAt ?? null };
        const anchor = loadLastCloudSync();
        const otherAccount = anchor?.userId && anchor.userId !== userId;
        const decision = resolveHydration({
          localData: latest.current, defaultData: defaultSalonData,
          lastSync: otherAccount ? null : anchor, cloudRecord: record,
        });
        const firstUpload = !record && !anchor?.userId && decision.localFingerprint !== stableSalonFingerprint(defaultSalonData);
        if (decision.action === 'conflict' || (!record && otherAccount) || firstUpload ||
          (lostWriteRace.current && decision.action !== 'in-sync')) {
          setSyncConflict({ userId, cloudRecord: record, otherAccount });
          setSyncStatus('error');
        } else if (decision.action === 'push-local') {
          await upload(userId, version);
        } else {
          if (decision.action === 'accept-cloud') accept(userId, record);
          else { remember(userId, latest.current, record.updatedAt); markReady(userId); }
          await drain(userId, version);
        }
      } catch (err) {
        if (isCurrent(userId, version)) {
          setSyncStatus('error');
          warn?.(err?.message || 'Cloud comparison failed. Your device copy is available.');
        }
      }
    };
    compare();
    return () => { generation.current++; };
  }, [userId, attempt, accept, drain, markReady, remember, upload, warn]);

  useEffect(() => {
    if (!userId || readyUser !== userId) return;
    const version = generation.current;
    const timer = setTimeout(() => {
      if (isCurrent(userId, version) && ready.current === userId && JSON.stringify(latest.current) !== lastUploaded) {
        upload(userId, version);
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [userId, readyUser, salonData, lastUploaded, upload]);

  useEffect(() => {
    if (!userId) return;
    const offline = () => { pause(); setSyncStatus('error'); };
    window.addEventListener('online', recheck);
    window.addEventListener('offline', offline);
    return () => {
      window.removeEventListener('online', recheck);
      window.removeEventListener('offline', offline);
    };
  }, [userId, pause, recheck]);

  // The sale is the durable queue item. Do not create a second copy of the
  // customer's details in the generic outbox or replay a void as a new sale.
  const [needsReview, setNeedsReview] = useState(() => new Set());
  useEffect(() => { setNeedsReview(new Set()); }, [billingSalonId, userId]);
  const hasInvoiceConflict = needsReview.size > 0 && salonData.sales?.some(s =>
    s?.invoiceSalonId === billingSalonId && isProvisionalBill(s) && needsReview.has(s.id));
  const pending = billingSalonId && salonData.sales?.find(s => typeof s?.id === 'string' &&
    s.id.trim() && s.id.length <= 128 && s.invoiceSalonId === billingSalonId && isProvisionalBill(s) &&
    !needsReview.has(s.id));
  const pendingId = pending?.id;
  const receipt = pending?.billNo;
  const [invoiceRetry, setInvoiceRetry] = useState(0);
  useEffect(() => {
    if (!pendingId || !userId || readyUser !== userId || !billingSalonId) return;
    const version = generation.current;
    let active = true;
    let timer;
    let delay = 5000;
    const valid = () => active && ready.current === userId && isCurrent(userId, version);
    const allocate = async () => {
      if (!valid() || navigator.onLine === false) return;
      const matches = s => s?.id === pendingId && s.billNo === receipt && s.invoiceSalonId === billingSalonId;
      if (!latest.current.sales.some(matches)) return;
      const allocation = persistLocal(latest.current) && await allocateSalonBillNo(billingSalonId, pendingId, userId);
      if (!valid()) return;
      if (allocation) {
        const { billNo, seqNum } = allocation;
        // A retry must never overwrite another sale's number or roll back
        // a simultaneous payment, void, reassignment or backup restore.
        if (!latest.current.sales.some(matches)) return;
        if (reconcileAllocatedBillNo(latest.current.sales, pendingId, billNo, seqNum) !== latest.current.sales) {
          setSalonData(previous => {
            if (!previous.sales.some(matches)) return previous;
            const sales = reconcileAllocatedBillNo(previous.sales, pendingId, billNo, seqNum);
            if (sales === previous.sales) return previous;
            return { ...previous, sales, invoiceSeq: Math.max(previous.invoiceSeq || 0, seqNum) };
          });
          return;
        }
        setNeedsReview(ids => new Set(ids).add(pendingId));
        warn?.(`Invoice number for ${receipt} could not be verified. Check Reports before retrying sync.`);
        return;
      }
      timer = setTimeout(allocate, delay);
      delay = Math.min(60000, delay * 2);
    };
    allocate();
    return () => { active = false; clearTimeout(timer); };
  }, [pendingId, receipt, billingSalonId, readyUser, userId, attempt, invoiceRetry, persistLocal, setSalonData, warn]);

  const handleForceSync = () => {
    if (!userId) return false;
    setNeedsReview(new Set());
    if (ready.current !== userId) { recheck(); return false; }
    setInvoiceRetry(n => n + 1);
    return upload(userId, generation.current);
  };
  const handleCloudRestoreNow = async () => {
    if (!userId) return false;
    pause();
    const version = generation.current;
    setSyncStatus('syncing');
    try {
      const record = await loadCloudSalonData(userId);
      if (!isCurrent(userId, version)) return false;
      if (record) return accept(userId, record);
      recheck();
      return false;
    } catch (err) {
      if (isCurrent(userId, version)) setSyncStatus('error');
      throw err;
    }
  };
  const chooseCopy = async (useCloud) => {
    if (!userId || syncConflict?.userId !== userId) return false;
    try {
      return useCloud ? accept(userId, syncConflict.cloudRecord) : await upload(userId, generation.current);
    } catch (err) {
      setSyncStatus('error');
      warn?.(err.message);
      return false;
    }
  };

  // The debounce interval is part of the save. Never signal success while
  // the device has a later edit, including edits made during an upload.
  const awaitingUpload = useMemo(() => userId && readyUser === userId && syncStatus === 'synced' &&
    JSON.stringify(salonData) !== lastUploaded, [userId, readyUser, syncStatus, salonData, lastUploaded]);
  return {
    currentUser: recoveryPending ? null : currentUser, recoveryPending, billingSalonId,
    recoveryVerified,
    finishPasswordRecovery: async (password) => {
      const id = verifiedRecoveryId.current;
      const { data } = await supabase.auth.getSession();
      if (!id || verifiedRecoveryId.current !== id || data?.session?.user?.id !== id) {
        throw new Error('This password reset session has expired. Request a new reset email.');
      }
      const result = await supabase.auth.updateUser({ password });
      if (result.error) throw result.error;
      if (verifiedRecoveryId.current !== id || result.data?.user?.id !== id) throw new Error('The signed-in account changed.');
      clearRecovery();
      verifiedRecoveryId.current = null;
      setRecoveryVerified(false);
      setRecoveryPending(false);
    },
    cancelPasswordRecovery: async () => {
      if (verifiedRecoveryId.current) {
        const { error } = await supabase.auth.signOut({ scope: 'local' });
        if (error) throw error;
        activeId.current = null;
        setCurrentUser(null);
      }
      clearRecovery();
      verifiedRecoveryId.current = null;
      setRecoveryVerified(false);
      setRecoveryPending(false);
    },
    syncStatus: hasInvoiceConflict ? 'error' : awaitingUpload ? 'syncing' : syncStatus,
    syncConflict, chooseCopy, dismissConflict: () => setSyncConflict(null),
    handleForceSync, handleCloudBackupNow: handleForceSync, handleCloudRestoreNow,
    handleRetryOutbox: () => { if (!userId) return false; retryDeadLetterOps(null, userId); return handleForceSync(); },
    handleSignOut: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) { warn?.('Sign-out failed. Please try again.'); return false; }
      return true;
    },
  };
}
