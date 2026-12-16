import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as SQLite from 'expo-sqlite';

// 화면이 가질 수 있는 상태 넷 — kind로 구분한다
type CipherState =
  | { kind: 'checking' }
  | { kind: 'on'; version: string }
  | { kind: 'off' }
  | { kind: 'error'; message: string };

export default function App() {
  const [state, setState] = useState<CipherState>({ kind: 'checking' });

  useEffect(() => {
    checkCipher().then(setState);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>곁 · M0 점검</Text>
      <Text style={styles.body}>{describe(state)}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

// SQLCipher가 빌드에 들어 있을 때만 이 PRAGMA가 한 줄을 돌려준다
async function checkCipher(): Promise<CipherState> {
  try {
    const db = await SQLite.openDatabaseAsync('m0-check.db');
    const row = await db.getFirstAsync<{ cipher_version: string }>('PRAGMA cipher_version');
    await db.closeAsync();
    return row ? { kind: 'on', version: row.cipher_version } : { kind: 'off' };
  } catch (e) {
    return { kind: 'error', message: e instanceof Error ? e.message : String(e) };
  }
}

function describe(state: CipherState): string {
  switch (state.kind) {
    case 'checking':
      return '확인 중…';
    case 'on':
      return `SQLCipher 켜짐 · ${state.version}`;
    case 'off':
      return 'SQLCipher 꺼짐 — 이 빌드로는 기록을 저장하면 안 된다';
    case 'error':
      return `오류: ${state.message}`;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  body: {
    fontSize: 16,
    textAlign: 'center',
  },
});
