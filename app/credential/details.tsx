import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Credential } from '../../src/domain/credential';
import { useGuardian } from '../../src/providers/GuardianProvider';
import {
  Busy,
  Button,
  Group,
  Note,
  Page,
  Row,
  showError,
} from '../../src/components/native/Controls';
function date(value?: string) {
  return value ? new Date(value).toLocaleString('pt-BR') : 'Não informada';
}
export default function Details() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repo, refresh, settings, reauthenticate, copy, theme } = useGuardian();
  const [credential, setCredential] = useState<Credential | null>(null),
    [revealed, setRevealed] = useState(false),
    [feedback, setFeedback] = useState(''),
    [readable, setReadable] = useState(false);
  useFocusEffect(
    useCallback(() => {
      let live = true;
      void repo
        .get(id)
        .then((c) => {
          if (live) setCredential(c);
        })
        .catch(showError);
      return () => {
        live = false;
        setRevealed(false);
        setReadable(false);
        setCredential(null);
        setFeedback('');
      };
    }, [repo, id]),
  );
  useEffect(() => {
    if (!revealed) return;
    const timer = setTimeout(() => {
      setRevealed(false);
      setReadable(false);
    }, settings.revealSeconds * 1000);
    return () => clearTimeout(timer);
  }, [revealed, settings.revealSeconds]);
  const reveal = async () => {
    if (revealed) {
      setRevealed(false);
      setReadable(false);
      return;
    }
    try {
      if (settings.revealAuth) await reauthenticate();
      setRevealed(true);
    } catch (e) {
      showError(e);
    }
  };
  const copied = async (value: string, secret: boolean) => {
    try {
      await copy(value, secret);
      setFeedback(secret ? 'Copiado. Limpeza automática programada.' : 'Usuário copiado.');
    } catch (e) {
      showError(e);
    }
  };
  if (!credential)
    return (
      <Page title="Credencial">
        <Busy />
      </Page>
    );
  return (
    <Page title={credential.name}>
      <Group title="Usuário">
        <Row label={credential.username} />
        <Row label="Copiar usuário" onPress={() => void copied(credential.username, false)} />
      </Group>
      <Group title="Senha">
        <View
          style={{ padding: 16 }}
          accessible
          accessibilityLabel={
            revealed && readable
              ? credential.password
              : 'Senha protegida. Use a ação de leitura deliberada para acessar.'
          }
        >
          <Text
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ fontSize: 20, color: theme.text, fontFamily: 'monospace' }}
          >
            {revealed ? credential.password : '••••••••••••'}
          </Text>
        </View>
        {revealed && (
          <Row label="Permitir leitura da senha neste campo" onPress={() => setReadable(true)} />
        )}
        <Row label={revealed ? 'Ocultar senha' : 'Mostrar senha'} onPress={() => void reveal()} />
        <Row label="Copiar senha" onPress={() => void copied(credential.password, true)} />
      </Group>
      {!!feedback && (
        <Text accessibilityLiveRegion="polite" style={{ color: theme.success }}>
          {feedback}
        </Text>
      )}
      <Group title="Informações">
        {!!credential.website && <Row label="Endereço" detail={credential.website} />}
        {!!credential.category && <Row label="Categoria" detail={credential.category} />}
        {!!credential.notes && <Row label="Observações" detail={credential.notes} />}
        <Row label="Cadastro" detail={date(credential.createdAt)} />
        <Row label="Última atualização" detail={date(credential.updatedAt)} />
        <Row label="Última alteração da senha" detail={date(credential.passwordUpdatedAt)} />
      </Group>
      <Button
        title={credential.favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        onPress={() =>
          void repo
            .save({ ...credential, favorite: !credential.favorite }, id)
            .then(async () => {
              await refresh();
              setCredential(await repo.get(id));
            })
            .catch(showError)
        }
      />
      <Button
        title="Editar credencial"
        onPress={() => {
          setRevealed(false);
          router.push({ pathname: '/credential/edit', params: { id } });
        }}
      />
      <Button
        danger
        title="Excluir credencial"
        onPress={() =>
          Alert.alert(
            'Excluir credencial?',
            'Esta ação remove o acesso do cofre. Backups anteriores permanecem sob seu controle.',
            [
              { text: 'Cancelar', style: 'cancel' },
              {
                text: 'Excluir',
                style: 'destructive',
                onPress: () =>
                  void repo
                    .remove(id)
                    .then(refresh)
                    .then(() => router.replace('/(tabs)/vault'))
                    .catch(showError),
              },
            ],
          )
        }
      />
      <Note>A senha volta a ficar oculta ao sair desta tela ou após o tempo configurado.</Note>
    </Page>
  );
}
