import React, { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Alert, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGuardian } from '../../src/providers/GuardianProvider';
import { DuplicatePolicy } from '../../src/services/import/legacy';
import {
  Busy,
  Button,
  Field,
  Group,
  Note,
  Page,
  Row,
  showError,
  Toggle,
} from '../../src/components/native/Controls';
export default function Backup() {
  const g = useGuardian();
  const { cancelImport } = g;
  const [mode, setMode] = useState<'export' | null>(null),
    [password, setPassword] = useState(''),
    [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false),
    [policy, setPolicy] = useState<DuplicatePolicy>('skip'),
    [replace, setReplace] = useState(false);
  useFocusEffect(
    useCallback(
      () => () => {
        setPassword('');
        setConfirm('');
        setMode(null);
        cancelImport();
      },
      [cancelImport],
    ),
  );
  const run = async (job: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await job();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };
  const performExport = async () => {
    if (!password || password !== confirm) {
      Alert.alert('Confira a senha', 'Preencha e confirme a mesma senha para o backup.');
      return;
    }
    const p = password;
    setPassword('');
    setConfirm('');
    setMode(null);
    await run(() => g.exportBackup(p));
  };
  const performImport = async () => {
    const p = password;
    setPassword('');
    await run(() => g.stageBackup(p));
  };
  const commit = () =>
    void run(async () => {
      await g.repo.commitImport(policy, replace);
      g.cancelImport();
      await g.refresh();
      Alert.alert(
        'Importação concluída',
        'Os registros foram criptografados com a chave deste dispositivo.',
      );
    });
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: g.theme.background }}>
      <Page title="Backup">
        <Note>Uma cópia protegida, para levar seu cofre com você.</Note>
        <Group title="Última exportação">
          <Row
            label={
              g.settings.lastBackup
                ? new Date(g.settings.lastBackup).toLocaleString('pt-BR')
                : 'Nenhum backup exportado'
            }
            detail="Confirme que o arquivo foi salvo no destino escolhido."
          />
        </Group>
        {busy && <Busy />}
        {!g.importPreview && !g.backupEnvelope && !mode && (
          <>
            <Button
              title="Exportar backup criptografado"
              disabled={busy}
              onPress={() => setMode('export')}
            />
            <Button
              title="Importar backup criptografado"
              disabled={busy}
              onPress={() => void run(() => g.chooseFile('backup'))}
            />
            <Button
              title="Importar arquivo TXT"
              disabled={busy}
              onPress={() => void run(() => g.chooseFile('txt'))}
            />
          </>
        )}
        {(mode === 'export' || g.backupEnvelope) && (
          <>
            <Note>
              {mode === 'export'
                ? 'Crie uma frase-senha longa, exclusiva e fácil de memorizar. Ela será necessária em qualquer dispositivo.'
                : 'Informe a senha criada quando este backup foi exportado.'}
            </Note>
            <Field
              label="Senha do backup"
              value={password}
              onChange={setPassword}
              secret
              maxLength={256}
            />
            {mode === 'export' && (
              <Field
                label="Confirmar senha do backup"
                value={confirm}
                onChange={setConfirm}
                secret
                maxLength={256}
              />
            )}
            <Button
              title={mode === 'export' ? 'Criptografar e compartilhar' : 'Abrir prévia segura'}
              disabled={busy}
              onPress={() => void (mode === 'export' ? performExport() : performImport())}
            />
            <Button
              title="Cancelar"
              onPress={() => {
                setMode(null);
                setPassword('');
                setConfirm('');
                g.cancelImport();
              }}
            />
          </>
        )}
        {g.importPreview && (
          <>
            <Group title="Prévia segura">
              <Row
                label={`${g.importPreview.valid} válidos · ${g.importPreview.invalid} inválidos`}
                detail={`${g.importPreview.duplicates} possíveis duplicidades`}
              />
              {g.importPreview.names.map((n, i) => (
                <Row key={i} label={n} />
              ))}
            </Group>
            <Group title="Duplicidades">
              {(
                [
                  ['skip', 'Ignorar duplicidades'],
                  ['update', 'Atualizar existentes'],
                  ['both', 'Manter ambas'],
                ] as const
              ).map(([p, label]) => (
                <Row key={p} label={label} onPress={() => setPolicy(p)}>
                  <Text style={{ color: g.theme.primary }}>{policy === p ? '✓' : ''}</Text>
                </Row>
              ))}
              <Toggle
                label="Substituir todos os dados"
                detail="Exige nova autenticação e confirmação. Faça um backup antes."
                value={replace}
                onChange={setReplace}
              />
            </Group>
            <Button
              title="Confirmar importação"
              disabled={busy || !g.importPreview.valid}
              onPress={() =>
                replace
                  ? Alert.alert(
                      'Substituir cofre?',
                      'Todos os registros atuais serão substituídos. Recomenda-se um backup antes de continuar.',
                      [
                        { text: 'Cancelar', style: 'cancel' },
                        { text: 'Substituir todos', style: 'destructive', onPress: commit },
                      ],
                    )
                  : commit()
              }
            />
            <Button title="Cancelar importação" onPress={g.cancelImport} />
          </>
        )}
        <Note>
          Guarde seu arquivo de backup e sua senha em locais seguros. Sem a senha, não será possível
          recuperar o conteúdo do backup.
        </Note>
        <Group title="Transferir para outro celular">
          <Row label="1. Salve seu arquivo .cguardian" />
          <Row label="2. Instale o Ciclope Guardian no destino" />
          <Row
            label="3. Abra um cofre e importe o backup"
            detail="A chave será protegida pelo novo dispositivo."
          />
        </Group>
        <Note>
          O arquivo TXT original contém senhas em texto puro e permanece no local de origem. Após a
          importação, remova-o com cuidado se não precisar mais dele.
        </Note>
      </Page>
    </SafeAreaView>
  );
}
