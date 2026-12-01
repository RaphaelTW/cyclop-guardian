import React from 'react';
import { Alert } from 'react-native';
import { useGuardian } from '../../src/providers/GuardianProvider';
import { Group, Note, Page, Row, showError, Toggle } from '../../src/components/native/Controls';
export default function Security() {
  const g = useGuardian();
  const pick = <T extends number>(
    title: string,
    values: readonly T[],
    change: (value: T) => Promise<unknown>,
    label: (value: T) => string = (n) => `${n} segundos`,
  ) =>
    Alert.alert(title, 'Escolha uma opção.', [
      ...values.map((v) => ({ text: label(v), onPress: () => void change(v).catch(showError) })),
      { text: 'Cancelar', style: 'cancel' },
    ]);
  return (
    <Page title="Segurança">
      <Group title="Bloqueio">
        <Row label="Bloquear imediatamente" onPress={g.lock} />
        <Row
          label="Bloquear ao sair do aplicativo"
          detail="Sempre ativo. A chave é removida da sessão em segundo plano."
        />
        <Row
          label="Bloqueio por inatividade"
          detail={`${g.settings.inactivity} segundos`}
          onPress={() =>
            pick('Inatividade', [15, 30, 60, 120, 300] as const, (v) =>
              g.updateSettings({ inactivity: v }),
            )
          }
        />
        <Row label="Proteção da chave" detail={g.status?.protection ?? 'Indisponível'} />
      </Group>
      <Group title="Autenticação adicional">
        <Toggle
          label="Para revelar senha"
          value={g.settings.revealAuth}
          onChange={(v) => void g.updateSettings({ revealAuth: v }).catch(showError)}
        />
        <Toggle
          label="Para copiar senha"
          value={g.settings.copyAuth}
          onChange={(v) => void g.updateSettings({ copyAuth: v }).catch(showError)}
        />
        <Row
          label="Tempo de exibição"
          detail={`${g.settings.revealSeconds} segundos`}
          onPress={() =>
            pick('Exibição da senha', [5, 10, 15] as const, (v) =>
              g.updateSettings({ revealSeconds: v }),
            )
          }
        />
      </Group>
      <Group title="Privacidade">
        <Toggle
          label="Proteção contra captura de tela"
          value={g.settings.capture}
          onChange={(v) => void g.updateSettings({ capture: v }).catch(showError)}
        />
        <Row
          label="Limpeza da área de transferência"
          detail={`${g.settings.clipboard} segundos`}
          onPress={() =>
            pick('Limpeza da cópia', [10, 15, 30, 60] as const, (v) =>
              g.updateSettings({ clipboard: v }),
            )
          }
        />
      </Group>
      <Note>
        O iOS não oferece bloqueio absoluto de screenshots. A prévia de multitarefa é ocultada; uma
        gravação detectada bloqueia a sessão. No Android, FLAG_SECURE protege as telas quando
        habilitado.
      </Note>
      <Note>
        A limpeza de cópias respeita conteúdo posterior de outros apps. No iOS, o sistema aplica a
        expiração; no Android, a limpeza depende do processo continuar ativo ou retornar ao primeiro
        plano.
      </Note>
      <Note>
        A criptografia, a autenticação do dispositivo e o bloqueio em segundo plano permanecem
        obrigatórios.
      </Note>
    </Page>
  );
}
