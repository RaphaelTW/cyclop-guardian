import { useAlerts } from '@/providers/AlertProvider';
import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { Button, Card, Field, Label, Screen, Toggle } from './UI';
import { Credential, validateCredential } from '@/domain/credential';
import { useGuardian } from '@/providers/GuardianProvider';
import { defaultPasswordOptions, estimatedBits, generatePassword, PasswordOptions } from '@/services/password';
import { copySensitive } from '@/services/clipboard';

export function CredentialForm({ existing }: { existing?: Credential }) {
  const alerts = useAlerts();
  const { records, replaceRecords, theme } = useGuardian();
  const [name, setName] = useState(existing?.name ?? '');
  const [username, setUsername] = useState(existing?.username ?? '');
  const [password, setPassword] = useState(existing?.password ?? '');
  const [website, setWebsite] = useState(existing?.website ?? '');
  const [category, setCategory] = useState(existing?.category ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [favorite, setFavorite] = useState(existing?.favorite ?? false);
  const [options, setOptions] = useState<PasswordOptions>(defaultPasswordOptions);
  const [generator, setGenerator] = useState(false);
  const [generated, setGenerated] = useState('');
  const [saving, setSaving] = useState(false);
  const dirty = name !== (existing?.name ?? '') || username !== (existing?.username ?? '') ||
    password !== (existing?.password ?? '') || website !== (existing?.website ?? '') ||
    category !== (existing?.category ?? '') || notes !== (existing?.notes ?? '') ||
    favorite !== (existing?.favorite ?? false);
  const cancel = useCallback(() => {
    if (!dirty) { router.back(); return; }
    alerts.alert('Descartar alterações?', 'Os dados não salvos serão perdidos.', [
      { text: 'Continuar editando', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => router.back() },
    ]);
  }, [dirty, alerts]);
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!dirty) return false;
      cancel(); return true;
    });
    return () => listener.remove();
  }, [dirty, cancel]);
  const setOption = <K extends keyof PasswordOptions>(key: K, value: PasswordOptions[K]) =>
    setOptions(previous => ({ ...previous, [key]: value }));
  const make = () => { try { setGenerated(generatePassword(options)); }
    catch (e) { alerts.alert('Gerador', e instanceof Error ? e.message : 'Opções inválidas.'); } };
  const save = async () => {
    const now = new Date().toISOString();
    const credential: Credential = { id: existing?.id ?? Crypto.randomUUID(), name, username,
      password, website: website || undefined, category: category || undefined,
      notes: notes || undefined, favorite, createdAt: existing?.createdAt ?? now, updatedAt: now,
      passwordUpdatedAt: existing && existing.password === password ? existing.passwordUpdatedAt : now };
    try { validateCredential(credential); } catch (e) {
      alerts.alert('Verifique os campos', e instanceof Error ? e.message : 'Dados inválidos.'); return;
    }
    setSaving(true);
    try {
      await replaceRecords(existing ? records.map(x => x.id === existing.id ? credential : x) : [...records, credential]);
      router.replace('/(tabs)/vault');
    } catch { alerts.alert('Erro', 'Não foi possível salvar no cofre.'); }
    finally { setSaving(false); }
  };
  return <><Stack.Screen options={{ gestureEnabled: false }} /><Screen title={existing ? 'Editar senha' : 'Nova senha'} onBack={cancel}>
    <Card><Field label="Site ou sistema *" value={name} onChangeText={setName} autoCorrect={false}
      autoCapitalize="words" maxLength={200} />
      <Field label="Usuário ou e-mail *" value={username} onChangeText={setUsername}
        autoCapitalize="none" autoCorrect={false} autoComplete="off" maxLength={320} />
      <Field label="Senha *" value={password} onChangeText={setPassword} secureTextEntry
        autoCapitalize="none" autoCorrect={false} autoComplete="off" textContentType="none" maxLength={4096} />
      <Button title="Gerar senha segura" secondary onPress={() => { setGenerator(!generator); if (!generated) make(); }} /></Card>
    {generator ? <Card><Label>Gerador de senhas</Label>
      <Field label="Comprimento (8 a 128)" value={String(options.length)} keyboardType="number-pad"
        onChangeText={text => setOption('length', Number(text))} />
      {([['upper', 'Maiúsculas'], ['lower', 'Minúsculas'], ['digits', 'Números'],
        ['symbols', 'Símbolos'], ['excludeAmbiguous', 'Excluir ambíguos']] as const).map(([key, title]) =>
        <View key={key} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingVertical: 6 }}><Label>{title}</Label></View>
          <Toggle label={title} value={options[key]} onValueChange={value => setOption(key, value)} /></View>)}
      <Text style={{ color: theme.text, fontSize: 18 }}>{generated || '••••••••'}</Text>
      <Label muted>Força estimada: {estimatedBits(options)} bits</Label>
      <Button title="Gerar novamente" secondary onPress={make} />
      <Button title="Copiar gerada" secondary onPress={async () => {
        if (!generated) return;
        try { await copySensitive(generated); alerts.alert('Senha copiada', 'A área de transferência será limpa quando possível.'); }
        catch { alerts.alert('Não foi possível copiar', 'Tente novamente.'); }
      }} />
      <Button title="Utilizar senha" onPress={() => { if (generated) { setPassword(generated); setGenerator(false); setGenerated(''); } }} />
    </Card> : null}
    <Card><Field label="URL" value={website} onChangeText={setWebsite} autoCapitalize="none"
      autoCorrect={false} keyboardType="url" maxLength={2048} />
      <Field label="Categoria" value={category} onChangeText={setCategory} maxLength={100} />
      <Field label="Observações" value={notes} onChangeText={setNotes} multiline maxLength={10000} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Label>Favorito</Label><Toggle label="Favorito" value={favorite} onValueChange={setFavorite} />
      </View></Card>
    <Button title={saving ? 'Salvando…' : 'Salvar credencial'} disabled={saving} onPress={save} />
    <Button title="Cancelar" secondary onPress={cancel} />
  </Screen></>;
}
