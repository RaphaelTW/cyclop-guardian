import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Label, Screen, SearchField, Section, SegmentedControl } from '@/components/guardian/UI';
import { Icon } from '@/components/guardian/Icon';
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
  return <Screen title="Cofre" subtitle="Suas senhas, só com você." action={
    <Pressable accessibilityRole="button" accessibilityLabel="Adicionar credencial" hitSlop={8} onPress={() => router.push('/credential/new')}
      style={({ pressed }) => ({ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
        backgroundColor: theme.primary, opacity: pressed ? 0.6 : 1 })}>
      <Icon name="add" size={28} color={theme.onPrimary} />
    </Pressable>}>
    <SearchField value={query} onChangeText={setQuery} />
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={{ fontSize: 20, fontWeight: '600', color: theme.text }}>{favorites ? 'Favoritos' : 'Todas as senhas'}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={favorites ? 'Mostrar todas as credenciais' : 'Mostrar favoritos'}
        accessibilityState={{ selected: favorites }} onPress={() => setFavorites(!favorites)}
        style={{ padding: 8, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Icon name={favorites ? 'star' : 'star-outline'} color={theme.primary} size={19} />
        <Text style={{ color: theme.primary, fontSize: 15 }}>Favoritos</Text>
      </Pressable>
    </View>
    <SegmentedControl<Sort> value={sort} onChange={setSort} label="Ordenar credenciais" options={[
      { value: 'name', label: 'A–Z' }, { value: 'createdAt', label: 'Cadastro' }, { value: 'updatedAt', label: 'Atualização' }]} />
    {items.length === 0 ? <Section>
      <View style={{ alignItems: 'center', paddingVertical: 28, gap: 12 }}>
        <Icon name="key-outline" size={48} color={theme.tertiaryText} />
        <Text style={{ color: theme.text, fontSize: 22, fontWeight: '600', textAlign: 'center' }}>
          {summaries.length === 0 ? 'Seu cofre começa aqui' : 'Nenhum resultado'}</Text>
        <Label muted>{summaries.length === 0 ? 'Adicione sua primeira senha ou importe um arquivo.' : 'Tente outro nome ou altere o filtro.'}</Label>
      </View>
      <Button title={summaries.length === 0 ? 'Adicionar credencial' : 'Limpar filtros'}
        onPress={() => { if (summaries.length === 0) router.push('/credential/new'); else { setQuery(''); setFavorites(false); } }} />
      <Button title="Importar arquivo TXT" secondary onPress={() => router.push('/(tabs)/backup')} />
    </Section> :
      <Section flush footer={`${items.length} ${items.length === 1 ? 'credencial' : 'credenciais'}`}>
        {items.map((item, index) => <Pressable key={item.id} accessibilityRole="button"
        accessibilityLabel={`Abrir ${item.name}`} onPress={() => router.push({ pathname: '/credential/details', params: { id: item.id } })}
        style={({ pressed }) => ({ backgroundColor: pressed ? theme.secondarySurface : theme.surface, paddingLeft: 16 })}>
        <View style={{ minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 13, paddingRight: 16,
          borderBottomWidth: index === items.length - 1 ? 0 : StyleSheet.hairlineWidth, borderBottomColor: theme.divider }}>
          <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: theme.secondarySurface,
            alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: theme.primary, fontSize: 19, fontWeight: '600' }}>{Array.from(item.name)[0]?.toUpperCase()}</Text>
          </View>
          <Text style={{ color: theme.text, fontSize: 17, letterSpacing: -0.3, flex: 1, paddingVertical: 14 }}>{item.name}</Text>
          {item.favorite ? <Icon name="star" color={theme.warning} size={16} /> : null}
          <Icon name="chevron-forward" color={theme.tertiaryText} size={17} />
        </View>
      </Pressable>)}</Section>}
  </Screen>;
}
