import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Label, Row, Screen, Section } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';
import { ThemeChoice, themeNames, themes } from '@/themes/tokens';

export default function AppearanceScreen() {
  const { themeChoice, setTheme, theme } = useGuardian();
  const standard: { choice: ThemeChoice; title: string; icon: 'contrast-outline' | 'sunny-outline' | 'moon-outline'; color: string }[] = [
    { choice: 'Sistema', title: 'Automática', icon: 'contrast-outline', color: theme.dark ? '#98989F' : '#8E8E93' },
    { choice: 'Light', title: 'Clara', icon: 'sunny-outline', color: theme.warning },
    { choice: 'Dark', title: 'Escura', icon: 'moon-outline', color: theme.dark ? '#6D7CFF' : '#6155F5' },
  ];
  const extras = themeNames.filter(name => name !== 'Light' && name !== 'Dark');
  return <Screen title="Aparência" onBack={() => router.back()}>
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 22, paddingVertical: 8 }}>
      {(['Light', 'Dark'] as const).map(name => <View key={name} accessibilityLabel={`Prévia ${name === 'Light' ? 'clara' : 'escura'}`}
        style={{ width: 100, height: 150, borderRadius: 19, borderWidth: 3, borderColor: themes[name].border,
          backgroundColor: themes[name].background, padding: 9, paddingTop: 25, gap: 9 }}>
        <View style={{ width: 42, height: 7, borderRadius: 4, backgroundColor: themes[name].text }} />
        {[0, 1, 2].map(index => <View key={index} style={{ height: 20, borderRadius: 5, backgroundColor: themes[name].surface }} />)}
        <View style={{ height: 8, marginTop: 4, width: 40, alignSelf: 'center', borderRadius: 4, backgroundColor: themes[name].primary }} />
      </View>)}
    </View>
    <Section title="Aparência" flush footer="Automática acompanha o modo claro ou escuro do dispositivo.">
      {standard.map(({ choice, title, icon, color }, index) => <Row key={choice} title={title} icon={icon} iconColor={color}
        selected={themeChoice === choice} last={index === standard.length - 1} onPress={() => { void setTheme(choice); }} />)}
    </Section>
    <Section title="Outros temas" flush footer="A alteração é aplicada imediatamente e salva neste dispositivo.">
      {extras.map((choice, index) => <Row key={choice} title={choice} icon="color-palette-outline" iconColor={themes[choice].primary}
        selected={themeChoice === choice} last={index === extras.length - 1} onPress={() => { void setTheme(choice); }} />)}
    </Section>
    <View style={{ alignItems: 'center' }}><Label muted>{theme.dark ? 'Modo escuro' : 'Modo claro'} · Interface inspirada no iPhone</Label></View>
  </Screen>;
}
