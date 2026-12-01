import React from 'react';
import { Text, View } from 'react-native';
import { themeNames, themes } from '../../src/themes/tokens';
import { useGuardian } from '../../src/providers/GuardianProvider';
import { Group, Note, Page, Row, showError } from '../../src/components/native/Controls';
export default function Appearance() {
  const { settings, updateSettings, theme } = useGuardian();
  return (
    <Page title="Aparência">
      <Note>Escolha a atmosfera do seu cofre. A mudança é aplicada imediatamente.</Note>
      <Group>
        <Row
          label="Seguir tema do dispositivo"
          onPress={() => void updateSettings({ theme: 'system' }).catch(showError)}
        >
          <Text style={{ color: theme.primary }}>{settings.theme === 'system' ? '✓' : ''}</Text>
        </Row>
      </Group>
      <Group title="Nove temas">
        {themeNames.map((name) => (
          <Row
            key={name}
            label={name}
            onPress={() => void updateSettings({ theme: name }).catch(showError)}
          >
            <View
              accessibilityLabel={`Prévia ${name}`}
              style={{
                flexDirection: 'row',
                gap: 4,
                padding: 6,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: theme.border,
                backgroundColor: themes[name].background,
              }}
            >
              <View
                style={{
                  width: 18,
                  height: 24,
                  borderRadius: 5,
                  backgroundColor: themes[name].surface,
                }}
              />
              <View
                style={{
                  width: 18,
                  height: 24,
                  borderRadius: 5,
                  backgroundColor: themes[name].primary,
                }}
              />
            </View>
            <Text style={{ color: theme.primary, width: 18 }}>
              {settings.theme === name ? '✓' : ''}
            </Text>
          </Row>
        ))}
      </Group>
    </Page>
  );
}
