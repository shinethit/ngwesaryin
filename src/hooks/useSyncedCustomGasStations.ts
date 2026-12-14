// [v7.6.101] Custom gas stations — was localStorage-only
// (`ngwe_custom_gas_stations`), so a station typed on one device
// never appeared on another and a delete never propagated. Now the
// uniform root-document pattern (see utils/userDocSync.ts): the
// `customGasStations` array on users/{uid} is the truth, adopted on
// every onSnapshot delivery; writes queue durably; migration upload
// only when the cloud field is absent; guest stays local-only. The
// device key remains the local cache both modals already read.

import { useEffect, useRef } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { isUserDocWritePending, writeUserDocFields } from '../lib/userDocSync';
import { useAuth } from '../context/AuthContext';
import { usePersistedState } from './usePersistedState';
import { decideScalarSnapshot, parseStringList } from '../utils/userDocSync';
import { usePgCloud } from '../lib/postgresSyncBridge';

export const CUSTOM_GAS_STATIONS_KEY = 'ngwe_custom_gas_stations';
export const CUSTOM_GAS_STATIONS_FIELD = 'customGasStations';

export function useSyncedCustomGasStations(): [
  string[],
  (value: string[] | ((prev: string[]) => string[])) => void,
] {
  const { user } = useAuth();
  const [stations, setStations] = usePersistedState<string[]>(CUSTOM_GAS_STATIONS_KEY, []);
  const stationsRef = useRef(stations);
  stationsRef.current = stations;
  const lastWrittenRef = useRef<string | null>(null);
  const migrationDoneRef = useRef(false);

  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    migrationDoneRef.current = false;
    lastWrittenRef.current = null; // [v7.6.101 R3] echo guard is per-account
    if (usePgCloud()) {
      const applyPrefs = (prefs: Record<string, unknown> | null | undefined) => {
        if (!prefs) return;
        const local = stationsRef.current;
        const decision = decideScalarSnapshot<string[]>({
          cloudValue: prefs[CUSTOM_GAS_STATIONS_FIELD],
          parse: parseStringList,
          localValue: local.length > 0 ? local : null,
          lastWrittenJson: lastWrittenRef.current,
          ownWritePending: isUserDocWritePending(uid, 'customGasStations'),
          migrationDone: migrationDoneRef.current,
        });
        if (decision.action === 'adopt') {
          if (JSON.stringify(decision.value) !== JSON.stringify(stationsRef.current)) {
            setStations(decision.value);
          }
        } else if (decision.action === 'migrate') {
          migrationDoneRef.current = true;
          lastWrittenRef.current = JSON.stringify(decision.value);
          writeUserDocFields(uid, 'customGasStations', {
            [CUSTOM_GAS_STATIONS_FIELD]: decision.value,
          });
        }
      };
      const onPrefs = (evt: Event) => {
        applyPrefs((evt as CustomEvent<Record<string, unknown>>).detail);
      };
      window.addEventListener('ngwe:pg-account-prefs-hydrated', onPrefs);
      return () => {
        window.removeEventListener('ngwe:pg-account-prefs-hydrated', onPrefs);
      };
    }
    const unsubscribe = onSnapshot(
      doc(db, 'users', uid),
      { includeMetadataChanges: true },
      (snap) => {
        const data = snap.exists() ? (snap.data() as Record<string, unknown>) : {};
        const local = stationsRef.current;
        const decision = decideScalarSnapshot<string[]>({
          cloudValue: data[CUSTOM_GAS_STATIONS_FIELD],
          parse: parseStringList,
          localValue: local.length > 0 ? local : null,
          lastWrittenJson: lastWrittenRef.current,
          ownWritePending: isUserDocWritePending(uid, 'customGasStations'),
          migrationDone: migrationDoneRef.current,
        });
        if (decision.action === 'adopt') {
          if (JSON.stringify(decision.value) !== JSON.stringify(stationsRef.current)) {
            setStations(decision.value);
          }
        } else if (decision.action === 'migrate') {
          migrationDoneRef.current = true;
          lastWrittenRef.current = JSON.stringify(decision.value);
          writeUserDocFields(uid, 'customGasStations', {
            [CUSTOM_GAS_STATIONS_FIELD]: decision.value,
          });
        }
      },
      () => {
        /* listener error: local list stays usable; next mount retries */
      },
    );
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const setSyncedStations = (value: string[] | ((prev: string[]) => string[])) => {
    const next = value instanceof Function ? value(stationsRef.current) : value;
    setStations(next);
    if (user) {
      lastWrittenRef.current = JSON.stringify(next);
      writeUserDocFields(user.uid, 'customGasStations', {
        [CUSTOM_GAS_STATIONS_FIELD]: next,
      });
    }
  };

  return [stations, setSyncedStations];
}
