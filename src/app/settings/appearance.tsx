import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, Label, Row, Screen, Button } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';
import { ThemeChoice, themeNames, themes } from '@/themes/tokens';

export default function AppearanceScreen() {
  const { themeChoice, setTheme, theme } = useGuardian();
  const choices: ThemeChoice[] = ['Sistema', ...themeNames];
  return <Screen title="Aparência"><Label muted>A alteração é aplicada imediatamente.</Label>
    <Card>{choices.map(choice => <Row key={choice} title={choice} detail={themeChoice === choice ? '✓' : undefined}
      onPress={() => setTheme(choice)} />)}</Card>
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {themeNames.map(name => <View key={name} accessibilityLabel={`Prévia ${name}`}
        style={{ backgroundColor: themes[name].background, width: 25, height: 25,
          borderRadius: 7, borderColor: themes[name].primary, borderWidth: 4 }} />)}
    </View>
    <Text style={{ color: theme.secondaryText }}>As telas sensíveis usam controles nativos com os tokens visuais do Puppertino.</Text>
    <Button title="Voltar" secondary onPress={() => router.back()} />
  </Screen>;
}
