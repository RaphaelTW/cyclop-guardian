export interface ImportedRecord { name: string; username: string; password: string }
export interface ImportPreview { records: ImportedRecord[]; names: string[]; invalid: number; duplicates: number }
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export const MAX_IMPORT_RECORDS = 10000;

export function parseLegacyTxt(text: string, existing: { name: string; username: string }[] = []): ImportPreview {
  if (new TextEncoder().encode(text).length > MAX_IMPORT_BYTES) throw new Error('Arquivo acima de 2 MiB.');
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const groups: string[][] = [];
  let group: string[] = [];
  for (const line of lines) {
    if (line === '') { if (group.length) groups.push(group); group = []; }
    else group.push(line);
  }
  if (group.length) groups.push(group);
  if (groups.length > MAX_IMPORT_RECORDS) throw new Error('Arquivo com registros demais.');
  const records: ImportedRecord[] = [];
  let invalid = 0;
  let duplicates = 0;
  const seen = new Set(existing.map(x => `${x.name.toLocaleLowerCase('pt-BR')}\0${x.username.toLocaleLowerCase('pt-BR')}`));
  for (const item of groups) {
    if (item.length !== 3 || !item[0].trim() || !item[1].trim() || !item[2] ||
        item[0].length > 200 || item[1].length > 320 || item[2].length > 4096) { invalid++; continue; }
    const key = `${item[0].toLocaleLowerCase('pt-BR')}\0${item[1].toLocaleLowerCase('pt-BR')}`;
    if (seen.has(key)) duplicates++;
    seen.add(key);
    records.push({ name: item[0], username: item[1], password: item[2] });
  }
  return { records, names: records.map(x => x.name), invalid, duplicates };
}
