import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { CredentialForm } from '@/components/guardian/CredentialForm';
import { Button, Screen } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';
export default function EditCredential() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { records } = useGuardian();
  const item = records.find(x => x.id === id);
  return item ? <CredentialForm existing={item} /> :
    <Screen title="Credencial indisponível"><Button title="Voltar" onPress={() => router.back()} /></Screen>;
}
