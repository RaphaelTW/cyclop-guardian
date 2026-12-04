import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Field, Label, Screen } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';

type Sort = 'name' | 'createdAt' | 'updatedAt';
export default function VaultScreen() {
  const { summaries, theme } = useGuardian();
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState(false);
  const [sort, setSort] = useState<Sort>('name');
  const items = useMemo(() => summaries.filter(x => (!favorites || x.favorite) &&
    x.name.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')))
    .sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name, 'pt-BR') :
      b[sort].localeCompare(a[sort])), [summaries, query, favorites, sort]);
  return <Screen title="Meu cofre">
    <Button title="Adicionar credencial" onPress={() => router.push('/credential/new')} />
    <Field label="Pesquisar por nome" value={query} onChangeText={setQuery} placeholder="Buscar site ou sistema"
      autoCorrect={false} />
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Label muted>{summaries.length} {summaries.length === 1 ? 'credencial' : 'credenciais'}</Label>
      <Pressable accessibilityRole="button" onPress={() => setFavorites(!favorites)}>
        <Text style={{ color: theme.primary, fontWeight: '600' }}>{favorites ? '★ Favoritos' : '☆ Favoritos'}</Text>
      </Pressable>
    </View>
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {([['name', 'A–Z'], ['createdAt', 'Cadastro'], ['updatedAt', 'Atualização']] as const).map(([key, title]) =>
        <Pressable key={key} accessibilityRole="button" onPress={() => setSort(key)}
          style={{ padding: 9, borderRadius: 9, backgroundColor: sort === key ? theme.primary : theme.surface }}>
          <Text style={{ color: sort === key ? theme.onPrimary : theme.text }}>{title}</Text>
        </Pressable>)}
    </View>
    {items.length === 0 ? <Card><Label>{summaries.length === 0 ? 'Nenhuma credencial cadastrada.' : 'Nenhum resultado encontrado.'}</Label>
      <Button title="Importar arquivo TXT" secondary onPress={() => router.push('/(tabs)/backup')} /></Card> :
      <Card>{items.map(item => <Pressable key={item.id} accessibilityRole="button"
        accessibilityLabel={`Abrir ${item.name}`} onPress={() => router.push({ pathname: '/credential/details', params: { id: item.id } })}
        style={{ minHeight: 52, borderBottomWidth: 1, borderBottomColor: theme.divider,
          flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: theme.secondarySurface,
          alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: theme.primary, fontWeight: '700' }}>{item.name[0]?.toUpperCase()}</Text></View>
        <Text style={{ color: theme.text, fontSize: 16, flex: 1 }}>{item.name}</Text>
        {item.favorite ? <Text style={{ color: theme.primary }}>★</Text> : null}
        <Text style={{ color: theme.tertiaryText, fontSize: 20 }}>›</Text>
      </Pressable>)}</Card>}
  </Screen>;
}
