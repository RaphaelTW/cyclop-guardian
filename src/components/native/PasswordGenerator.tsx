import React, { useState } from 'react';
import { Modal, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Crypto from 'expo-crypto';
import { defaultGenerator, estimatedStrength, generatePassword } from '../../security/generator';
import { useGuardian } from '../../providers/GuardianProvider';
import { Button, Field, Group, Note, Page, showError, Toggle } from './Controls';
export function PasswordGenerator({
  onUse,
  onClose,
}: {
  onUse: (password: string) => void;
  onClose: () => void;
}) {
  const { theme, copy } = useGuardian();
  const [options, setOptions] = useState(defaultGenerator),
    [length, setLength] = useState('24');
  const [password, setPassword] = useState(() =>
    generatePassword(defaultGenerator, Crypto.getRandomBytes),
  );
  const [readable, setReadable] = useState(false);
  const regenerate = () => {
    try {
      setReadable(false);
      setPassword(generatePassword({ ...options, length: Number(length) }, Crypto.getRandomBytes));
    } catch (e) {
      showError(e);
    }
  };
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        <Page title="Gerar senha">
          <View
            accessible
            accessibilityLabel={readable ? password : 'Senha gerada, conteúdo protegido'}
            style={{ padding: 18, backgroundColor: theme.surface, borderRadius: 16 }}
          >
            <Text
              importantForAccessibility="no-hide-descendants"
              accessibilityElementsHidden
              style={{ color: theme.text, fontSize: 20, fontFamily: 'monospace' }}
            >
              {password}
            </Text>
          </View>
          <Button title="Permitir leitura da senha gerada" onPress={() => setReadable(true)} />
          <Note>
            {estimatedStrength(password)}. A estimativa pressupõe geração aleatória; não avalia
            senhas reutilizadas.
          </Note>
          <Field label="Comprimento (8 a 128)" value={length} onChange={setLength} maxLength={3} />
          <Group title="Incluir">
            {(
              [
                ['upper', 'Maiúsculas'],
                ['lower', 'Minúsculas'],
                ['digits', 'Números'],
                ['symbols', 'Símbolos'],
                ['excludeAmbiguous', 'Excluir caracteres ambíguos'],
              ] as const
            ).map(([key, label]) => (
              <Toggle
                key={key}
                label={label}
                value={options[key]}
                onChange={(v) => setOptions((o) => ({ ...o, [key]: v }))}
              />
            ))}
          </Group>
          <Button title="Gerar novamente" onPress={regenerate} />
          <Button
            title="Copiar senha gerada"
            onPress={() =>
              void copy(password)
                .then(() => undefined)
                .catch(showError)
            }
          />
          <Button
            title="Utilizar senha"
            onPress={() => {
              onUse(password);
              setPassword('');
            }}
          />
          <Button
            title="Cancelar"
            onPress={() => {
              setPassword('');
              onClose();
            }}
          />
        </Page>
      </SafeAreaView>
    </Modal>
  );
}
