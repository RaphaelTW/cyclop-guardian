import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Button, Field, Label } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';
import { importBackup } from '@/services/backup';
import { Credential } from '@/domain/credential';

export default function LockedScreen() {
  const { phase, reason, theme, unlock, restoreRecords, autoUnlockPending } = useGuardian();
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState('');
  const [preview, setPreview] = useState<Credential[] | null>(null);
  const insets = useSafeAreaInsets();
  useEffect(() => { if (phase === 'LOCKED' && autoUnlockPending) unlock(); }, [phase, autoUnlockPending, unlock]);
  return <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top,
    paddingBottom: insets.bottom, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 18 }}>
    <Image source={require('../../assets/images/icon.png')} accessibilityLabel="Retrato do Ciclope Guardian com olho vermelho e moldura dourada"
      style={{ width: 148, height: 148, borderRadius: 24, borderWidth: 2, borderColor: theme.primary }} />
    <Text style={{ color: theme.text, fontSize: 28, fontWeight: '700' }}>Ciclope Guardian</Text>
    <Label>Suas senhas. Seu controle. Sua privacidade.</Label>
    {phase === 'INITIALIZING' || phase === 'AUTHENTICATING' ? <ActivityIndicator color={theme.primary} /> : <>
      <Text style={{ color: theme.text, fontSize: 17, marginTop: 16 }}>Seu cofre está protegido.</Text>
      {reason ? <Text style={{ color: theme.danger, textAlign: 'center' }}>{reason}</Text> : null}
      {phase === 'KEY_INVALIDATED' ? <>
        <Label muted>O cofre local não pode ser aberto. A recuperação exige um backup .cguardian válido e a frase-senha.</Label>
        {!recovery ? <Button title="Restaurar backup" onPress={() => setRecovery(true)} /> : <View style={{ width: '100%', gap: 10 }}>
          <Field label="Frase-senha do backup" value={password} onChangeText={setPassword}
            secureTextEntry autoCorrect={false} autoCapitalize="none" autoComplete="off" textContentType="none" />
          <Button title="Selecionar .cguardian" onPress={async () => {
            try {
              const picked = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
              if (picked.canceled) return;
              const asset = picked.assets[0];
              if (asset.size && asset.size > 8 * 1024 * 1024) throw new Error('Arquivo grande demais.');
              const file = new File(asset.uri);
              if (file.size > 8 * 1024 * 1024) throw new Error('Arquivo grande demais.');
              let text: string;
              try { text = await file.text(); } finally { try { file.delete(); } catch {} }
              setPreview(importBackup(text, password));
            } catch (e) { Alert.alert('Recuperação', e instanceof Error ? e.message : 'Backup inválido.'); }
          }} />
          {preview ? <>
            <Label>{preview.length} credenciais no backup.</Label>
            <Button title="Substituir cofre inacessível" danger onPress={() => Alert.alert('Confirmar restauração',
              'O cofre local inacessível será substituído pelo backup. Esta ação exige autenticação do dispositivo.', [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Restaurar', style: 'destructive', onPress: async () => {
                  try { await restoreRecords(preview); setPreview(null); setPassword(''); }
                  catch { Alert.alert('Recuperação', 'Não foi possível restaurar o backup.'); }
                } },
              ])} />
          </> : null}
          <Button title="Cancelar recuperação" secondary onPress={() => { setPreview(null); setPassword(''); setRecovery(false); }} />
        </View>}
      </> : null}
      {phase === 'LOCKED' ? <View style={{ width: '100%' }}><Button title="Desbloquear cofre" onPress={unlock} /></View> : null}
    </>}
  </View>;
}
