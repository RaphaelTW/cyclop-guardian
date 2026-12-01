import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useGuardian } from '../../src/providers/GuardianProvider';
import { Group, Note, Page, Row } from '../../src/components/native/Controls';
import { LICENSES, PRIVACY, SECURITY_INFO } from '../../src/constants/legal';
export default function About() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  const { status } = useGuardian();
  return (
    <Page title="Ciclope Guardian">
      <Group>
        <Row label="Versão" detail="1.0.0" />
        <Row label="Suas senhas. Seu controle. Sua privacidade." />
        <Row label="Proteção do dispositivo" detail={status?.protection} />
      </Group>
      {section === 'licenses' ? (
        <Note>{LICENSES}</Note>
      ) : (
        <>
          <Note>{PRIVACY}</Note>
          <Note>{SECURITY_INFO}</Note>
          <Note>{LICENSES}</Note>
        </>
      )}
    </Page>
  );
}
