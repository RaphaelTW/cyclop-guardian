import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, Image, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { security } from '../../../modules/guardian-security/src';
import { useGuardian } from '../../providers/GuardianProvider';
import { Busy, Button, Note, showError } from './Controls';
import logo from '../../../assets/images/icon.png';
export function LockScreen() {
  const { theme, state, status, error, unlock, recover } = useGuardian();
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) =>
      Animated.timing(opacity, {
        toValue: 1,
        duration: reduced ? 0 : 350,
        useNativeDriver: true,
      }).start(),
    );
  }, [opacity]);
  const invalid = state === 'KEY_INVALIDATED' || state === 'ERROR';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <Animated.ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: 30,
          maxWidth: 560,
          width: '100%',
          alignSelf: 'center',
        }}
        style={{ opacity }}
      >
        <View style={{ alignItems: 'center', gap: 16 }}>
          <Image
            source={logo}
            accessibilityLabel="Olho de ciclope integrado a um escudo"
            style={{ width: 112, height: 112, borderRadius: 28 }}
          />
          <Text
            accessibilityRole="header"
            style={{ fontSize: 29, fontWeight: '700', color: theme.text, textAlign: 'center' }}
          >
            Ciclope Guardian
          </Text>
          <Text style={{ color: theme.primary, fontSize: 32 }} accessibilityLabel="Cofre bloqueado">
          🔒
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 17 }}>
            Seu cofre está protegido.
          </Text>
        </View>
        {state === 'INITIALIZING' || state === 'AUTHENTICATING' ? (
          <Busy />
        ) : (
          <View style={{ marginTop: 30 }}>
            <Button title="Desbloquear cofre" testID="unlock-vault" onPress={() => void unlock()} />
            {status?.secure === false && (
              <Button
                title="Configurar segurança do celular"
                onPress={() => security.openSecuritySettings()}
              />
            )}
          </View>
        )}
        {!!error && (
          <Text
            accessibilityLiveRegion="polite"
            style={{ color: theme.danger, marginVertical: 15 }}
          >
            {error}
          </Text>
        )}
        {status?.interrupted && (
          <Note>
            Uma gravação foi interrompida. O último arquivo confirmado será validado antes da
            abertura.
          </Note>
        )}
        {invalid && (
          <>
            <Button
              title="Recuperar gravação anterior"
              onPress={() =>
                Alert.alert(
                  'Recuperar gravação',
                  'Tentar recuperar a última versão confirmada, caso exista uma gravação interrompida?',
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Recuperar', onPress: () => void recover().catch(showError) },
                  ],
                )
              }
            />
            <Button
              danger
              title="Excluir cofre inacessível"
              onPress={() =>
                Alert.alert(
                  'Exclusão permanente',
                  'O arquivo atual será apagado. Prossiga somente se tiver um backup .cguardian e sua senha. Depois, crie um cofre e importe esse backup.',
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    {
                      text: 'Excluir permanentemente',
                      style: 'destructive',
                      onPress: () =>
                        void security
                          .resetInaccessible('EXCLUIR COFRE INACESSÍVEL')
                          .then(() => unlock())
                          .catch(showError),
                    },
                  ],
                )
              }
            />
          </>
        )}
        <Note>Suas senhas. Seu controle. Sua privacidade.</Note>
        <Note>
          Sem conta. Sem nuvem. Tudo fica neste dispositivo. Faça um backup criptografado para
          recuperar seus dados em outro celular.
        </Note>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}
