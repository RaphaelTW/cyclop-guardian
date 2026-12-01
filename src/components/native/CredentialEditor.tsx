import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { CredentialInput, LIMITS } from '../../domain/credential';
import { useGuardian } from '../../providers/GuardianProvider';
import { Busy, Button, Field, Group, Note, Page, showError, Toggle } from './Controls';
import { PasswordGenerator } from './PasswordGenerator';
const blank: CredentialInput = {
  name: '',
  username: '',
  password: '',
  website: '',
  category: '',
  notes: '',
  favorite: false,
};
export function CredentialEditor({ editing = false }: { editing?: boolean }) {
  const { id } = useLocalSearchParams<{ id: string }>(),
    { repo, refresh, state } = useGuardian();
  const [form, setForm] = useState<CredentialInput>(blank),
    [busy, setBusy] = useState(editing),
    [generator, setGenerator] = useState(false);
  const [dirty, setDirty] = useState(false),
    [saved, setSaved] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (editing && id)
      void repo
        .get(id)
        .then((c) => {
          if (mounted.current) setForm(c);
        })
        .catch(showError)
        .finally(() => {
          if (mounted.current) setBusy(false);
        });
  }, [editing, id, repo]);
  usePreventRemove(state === 'UNLOCKED' && dirty && !saved, ({ repeat }) =>
    Alert.alert('Descartar alterações?', 'As alterações ainda não foram salvas.', [
      { text: 'Continuar editando', style: 'cancel' },
      {
        text: 'Descartar',
        style: 'destructive',
        onPress: () => {
          setDirty(false);
          repeat();
        },
      },
    ]),
  );
  const change = useCallback(
    <K extends keyof CredentialInput>(key: K, value: CredentialInput[K]) => {
      setDirty(true);
      setForm((f) => ({ ...f, [key]: value }));
    },
    [],
  );
  const save = async () => {
    setBusy(true);
    try {
      await repo.save(form, editing ? id : undefined);
      await refresh();
      setSaved(true);
      setDirty(false);
      Alert.alert('Credencial salva', 'As informações foram criptografadas no seu cofre.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e) {
      showError(e);
    } finally {
      if (mounted.current) setBusy(false);
    }
  };
  return (
    <Page title={editing ? 'Editar acesso' : 'Novo acesso'}>
      {busy ? (
        <Busy />
      ) : (
        <>
          <Note>Os campos abaixo são nativos e permanecem fora da camada WebView.</Note>
          <Field
            label="Nome do site ou sistema"
            testID="credential-name"
            value={form.name}
            onChange={(v) => change('name', v)}
            maxLength={LIMITS.name}
          />
          <Field
            label="Usuário ou e-mail"
            testID="credential-username"
            value={form.username}
            onChange={(v) => change('username', v)}
            maxLength={LIMITS.username}
          />
          <Field
            label="Senha"
            testID="credential-password"
            value={form.password}
            onChange={(v) => change('password', v)}
            secret
            maxLength={LIMITS.password}
          />
          <Button title="Gerar senha segura" onPress={() => setGenerator(true)} />
          <Field
            label="URL (opcional)"
            value={form.website ?? ''}
            onChange={(v) => change('website', v)}
            maxLength={LIMITS.website}
          />
          <Field
            label="Categoria (opcional)"
            value={form.category ?? ''}
            onChange={(v) => change('category', v)}
            maxLength={LIMITS.category}
          />
          <Field
            label="Observações (opcional)"
            value={form.notes ?? ''}
            onChange={(v) => change('notes', v)}
            multiline
            maxLength={LIMITS.notes}
          />
          <Group>
            <Toggle
              label="Favorito"
              value={form.favorite}
              onChange={(v) => change('favorite', v)}
            />
          </Group>
          <Button title="Salvar credencial" testID="save-credential" onPress={() => void save()} />
          <Button title="Cancelar" onPress={() => router.back()} />
        </>
      )}
      {generator && (
        <PasswordGenerator
          onClose={() => setGenerator(false)}
          onUse={(p) => {
            change('password', p);
            setGenerator(false);
          }}
        />
      )}
    </Page>
  );
}
