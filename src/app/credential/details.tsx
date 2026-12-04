import { useAlerts } from '@/providers/AlertProvider';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Label, Screen } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';
import { stepUp } from '@/security/guardian';
import { copySensitive } from '@/services/clipboard';

export default function DetailsScreen() {
  const alerts = useAlerts();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { records, replaceRecords, theme, security } = useGuardian();
  const item = records.find(x => x.id === id);
  const [visible, setVisible] = useState(false);
  useEffect(() => { if (!visible) return; const timer = setTimeout(() => setVisible(false), security.displaySeconds * 1000);
    return () => clearTimeout(timer); }, [visible, security.displaySeconds]);
  if (!item) return <Screen title="Credencial indisponível"><Button title="Voltar" onPress={() => router.back()} /></Screen>;
  const copyPassword = async () => { try { if (security.copyAuth) await stepUp();
      await copySensitive(item.password, security.clipboardSeconds * 1000);
      alerts.alert('Senha copiada', 'A área de transferência será limpa quando possível.'); }
    catch { alerts.alert('Não foi possível copiar', 'A autenticação foi cancelada.'); } };
  const show = async () => { try { if (security.revealAuth) await stepUp(); setVisible(true); } catch { setVisible(false); } };
  const remove = () => alerts.alert('Excluir credencial?', `Excluir ${item.name} do cofre?`, [
    { text: 'Cancelar', style: 'cancel' }, { text: 'Excluir', style: 'destructive', onPress: async () => {
      try { await replaceRecords(records.filter(x => x.id !== item.id)); router.replace('/(tabs)/vault'); }
      catch { alerts.alert('Erro', 'Não foi possível salvar a exclusão.'); }
    } },
  ]);
  return <Screen title={item.name} onBack={() => router.back()}>
    <Card><Label muted>Usuário ou e-mail</Label><Label>{item.username}</Label>
      <Button title="Copiar usuário" secondary onPress={async () => {
        try { await copySensitive(item.username, security.clipboardSeconds * 1000);
          alerts.alert('Usuário copiado', 'A área de transferência será limpa quando possível.'); }
        catch { alerts.alert('Não foi possível copiar', 'Tente novamente.'); }
      }} /></Card>
    <Card><Label muted>Senha</Label>
      <Text accessibilityLabel={visible ? 'Senha visível' : 'Senha oculta'}
        style={{ color: theme.text, fontSize: 18, letterSpacing: visible ? 0 : 3 }}>
        {visible ? item.password : '••••••••••••'}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}><View style={{ flex: 1 }}>
        <Button title={visible ? 'Ocultar senha' : 'Mostrar senha'} secondary
          onPress={visible ? () => setVisible(false) : show} /></View>
        <View style={{ flex: 1 }}><Button title="Copiar senha" onPress={copyPassword} /></View></View></Card>
    {item.website ? <Card><Label muted>Endereço</Label><Label>{item.website}</Label></Card> : null}
    {item.category ? <Card><Label muted>Categoria</Label><Label>{item.category}</Label></Card> : null}
    {item.notes ? <Card><Label muted>Observações</Label><Label>{item.notes}</Label></Card> : null}
    <Card><Label muted>Criada em {new Date(item.createdAt).toLocaleString('pt-BR')}</Label>
      <Label muted>Atualizada em {new Date(item.updatedAt).toLocaleString('pt-BR')}</Label>
      {item.passwordUpdatedAt ? <Label muted>Senha alterada em {new Date(item.passwordUpdatedAt).toLocaleString('pt-BR')}</Label> : null}</Card>
    <Button title={item.favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'} secondary onPress={async () => {
      try { await replaceRecords(records.map(x => x.id === item.id ? { ...x, favorite: !x.favorite,
        updatedAt: new Date().toISOString() } : x)); } catch { alerts.alert('Erro', 'Não foi possível salvar.'); }
    }} />
    <Button title="Editar" onPress={() => router.push({ pathname: '/credential/edit', params: { id: item.id } })} />
    <Button title="Excluir credencial" danger onPress={remove} />
    <Button title="Voltar" secondary onPress={() => router.back()} />
  </Screen>;
}
