import { useAlerts } from '@/providers/AlertProvider';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Button, Card, Field, FieldGroup, Label, Screen, SegmentedControl } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';
import { exportBackup, importBackup } from '@/services/backup';
import { ImportedRecord, parseLegacyTxt, ImportPreview, MAX_IMPORT_BYTES } from '@/services/importTxt';
import { Credential } from '@/domain/credential';
import { stepUp } from '@/security/guardian';

type DuplicatePolicy = 'skip' | 'update' | 'keep';
export default function BackupScreen() {
  const alerts = useAlerts();
  const { records, replaceRecords, theme } = useGuardian();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [lastBackup, setLastBackup] = useState('Nunca');
  const [busy, setBusy] = useState(false);
  const [txt, setTxt] = useState<ImportPreview | null>(null);
  const [imported, setImported] = useState<Credential[] | null>(null);
  const [policy, setPolicy] = useState<DuplicatePolicy>('skip');
  useEffect(() => { SecureStore.getItemAsync('guardian.lastBackup').then(x => { if (x) setLastBackup(x); }); }, []);
  const select = async (): Promise<string | null> => {
    const picked = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (picked.canceled) return null;
    const asset = picked.assets[0];
    if (asset.size && asset.size > 8 * 1024 * 1024) throw new Error('Arquivo grande demais.');
    const file = new File(asset.uri);
    if (file.size > 8 * 1024 * 1024) throw new Error('Arquivo grande demais.');
    try { return await file.text(); } finally { try { file.delete(); } catch {} }
  };
  const exportFile = async () => {
    if (password !== confirmation) { alerts.alert('Backup', 'As senhas de backup não coincidem.'); return; }
    setBusy(true);
    let file: File | null = null;
    try {
      await stepUp();
      const text = exportBackup(records, password);
      const date = new Date().toISOString().slice(0, 10);
      file = new File(Paths.cache, `ciclope-guardian-backup-${date}.cguardian`);
      file.create({ overwrite: true });
      file.write(text);
      await Sharing.shareAsync(file.uri, { mimeType: 'application/octet-stream', dialogTitle: 'Salvar backup criptografado' });
      const now = new Date().toLocaleString('pt-BR');
      await SecureStore.setItemAsync('guardian.lastBackup', now);
      setLastBackup(now); setPassword(''); setConfirmation('');
    } catch (e) { alerts.alert('Backup', e instanceof Error ? e.message : 'Não foi possível exportar.'); }
    finally { if (file) try { file.delete(); } catch {}; setBusy(false); }
  };
  const chooseTxt = async () => {
    setBusy(true);
    try {
      const text = await select(); if (text === null) return;
      if (new TextEncoder().encode(text).length > MAX_IMPORT_BYTES || text.includes('\uFFFD'))
        throw new Error('Arquivo inválido ou não codificado em UTF-8.');
      setTxt(parseLegacyTxt(text, records)); setImported(null);
    } catch (e) { alerts.alert('Importação TXT', e instanceof Error ? e.message : 'Arquivo inválido.'); }
    finally { setBusy(false); }
  };
  const chooseBackup = async () => {
    setBusy(true);
    try { const text = await select(); if (text === null) return;
      setImported(importBackup(text, password)); setTxt(null);
    } catch (e) { alerts.alert('Importação', e instanceof Error ? e.message : 'Backup inválido.'); }
    finally { setBusy(false); }
  };
  const merge = (incoming: Credential[]): Credential[] => {
    const result = [...records];
    for (const item of incoming) {
      const position = result.findIndex(x => x.name.toLocaleLowerCase('pt-BR') === item.name.toLocaleLowerCase('pt-BR') &&
        x.username.toLocaleLowerCase('pt-BR') === item.username.toLocaleLowerCase('pt-BR'));
      if (position >= 0 && policy === 'skip') continue;
      if (position >= 0 && policy === 'update') result[position] = { ...item, id: result[position].id,
        createdAt: result[position].createdAt, updatedAt: new Date().toISOString(),
        passwordUpdatedAt: result[position].password === item.password ? result[position].passwordUpdatedAt : new Date().toISOString() };
      else result.push({ ...item, id: Crypto.randomUUID() });
    }
    return result;
  };
  const confirmTxt = async () => {
    if (!txt) return;
    const now = new Date().toISOString();
    const incoming: Credential[] = txt.records.map((x: ImportedRecord) => ({ ...x,
      id: Crypto.randomUUID(), favorite: false, createdAt: now, updatedAt: now,
      passwordUpdatedAt: now }));
    setBusy(true);
    try { await replaceRecords(merge(incoming)); setTxt(null); alerts.alert('Importação concluída'); }
    catch { alerts.alert('Erro', 'Nenhuma alteração foi salva.'); }
    finally { setBusy(false); }
  };
  const confirmBackup = async (replace: boolean) => {
    if (!imported) return;
    setBusy(true);
    try {
      if (replace) await stepUp();
      await replaceRecords(replace ? imported : merge(imported));
      setImported(null); setPassword(''); alerts.alert('Backup restaurado');
    } catch { alerts.alert('Erro', 'Nenhuma alteração foi salva.'); }
    finally { setBusy(false); }
  };
  return <Screen title="Backup" subtitle="Uma cópia segura, sob seu controle.">
    <Card><Label muted>Última exportação: {lastBackup}</Label>
      <Label>Guarde seu arquivo de backup e sua senha em locais seguros. Sem a senha, não será possível recuperar o conteúdo do backup.</Label></Card>
    <View style={{ gap: 14 }}><Label>Backup criptografado</Label><FieldGroup>
      <Field label="Frase-senha do backup" value={password} onChangeText={setPassword}
        secureTextEntry autoCorrect={false} autoCapitalize="none" autoComplete="off" textContentType="none" />
      <Field label="Confirmar frase-senha para exportar" value={confirmation} onChangeText={setConfirmation}
        secureTextEntry autoCorrect={false} autoCapitalize="none" autoComplete="off" textContentType="none" />
      </FieldGroup><Button title="Exportar backup" icon="share-outline" disabled={busy} onPress={exportFile} />
      <Button title="Importar backup" icon="arrow-down-outline" secondary disabled={busy} onPress={chooseBackup} />
      <Label muted>A frase-senha é independente do desbloqueio do celular.</Label></View>
    <Card><Label>Arquivo legado TXT</Label><Button title="Importar arquivo TXT" secondary disabled={busy} onPress={chooseTxt} />
      <Label muted>O TXT original permanece sem criptografia fora do aplicativo. Apague-o com segurança após importar.</Label></Card>
    {txt ? <Card><Label>Prévia do TXT</Label>
      <Label>{txt.records.length} válidos · {txt.invalid} inválidos · {txt.duplicates} possíveis duplicidades</Label>
      {txt.names.slice(0, 30).map((name, index) => <Text key={index} style={{ color: theme.text }}>{name}</Text>)}
      {txt.names.length > 30 ? <Label muted>Mais {txt.names.length - 30} registros</Label> : null}
      <DuplicateChoices value={policy} onChange={setPolicy} />
      <Button title="Confirmar importação TXT" disabled={busy || txt.records.length === 0} onPress={confirmTxt} />
      <Button title="Cancelar" secondary onPress={() => setTxt(null)} /></Card> : null}
    {imported ? <Card><Label>Prévia do backup: {imported.length} credenciais</Label>
      {imported.slice(0, 30).map(x => <Text key={x.id} style={{ color: theme.text }}>{x.name}</Text>)}
      <DuplicateChoices value={policy} onChange={setPolicy} />
      <Button title="Mesclar backup" disabled={busy} onPress={() => confirmBackup(false)} />
      <Button title="Substituir todas as credenciais" danger disabled={busy} onPress={() =>
        alerts.alert('Substituir o cofre?', 'Faça um backup do cofre atual antes de substituir. Esta ação exige autenticação.', [
          { text: 'Cancelar', style: 'cancel' }, { text: 'Substituir', style: 'destructive', onPress: () => confirmBackup(true) },
        ])} />
      <Button title="Cancelar" secondary onPress={() => setImported(null)} /></Card> : null}
    <Card><Label>Transferência para outro dispositivo</Label>
      <Label muted>Exporte um arquivo .cguardian, transfira-o por um meio de sua escolha e importe no novo dispositivo usando a mesma frase-senha.</Label></Card>
  </Screen>;
}

function DuplicateChoices({ value, onChange }: { value: DuplicatePolicy; onChange: (x: DuplicatePolicy) => void }) {
  return <View style={{ gap: 8 }}><Label>Duplicidades</Label>
    <SegmentedControl value={value} onChange={onChange} label="Política de duplicidades" options={[
      { value: 'skip', label: 'Ignorar' }, { value: 'update', label: 'Atualizar' }, { value: 'keep', label: 'Manter ambas' },
    ]} />
  </View>;
}
