import React from 'react';
import { WebView } from 'react-native-webview';
import { useGuardian } from '@/providers/GuardianProvider';
import { puppertinoCss } from './puppertinoCss';

export function PuppertinoPreview() {
  const { theme } = useGuardian();
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; frame-src 'none'; child-src 'none'; object-src 'none'; base-uri 'none'">
    <style>${puppertinoCss}</style><style>:root{--p-control-accent:${theme.primary};--primary-col-ac:${theme.primary};}
    body{background:${theme.background};color:${theme.text};padding:16px;font-family:system-ui,-apple-system,sans-serif}
    .p-list-touch{background:${theme.surface}}</style></head><body class="p-type">
    <h1 class="p-large-title-2">Ciclope Guardian</h1>
    <p>Prévia visual local do Puppertino 2.0.0</p>
    <h2 class="p-list-touch-header">Componentes</h2>
    <ul class="p-list p-list-touch p-list-inset">
      <li class="p-list-row"><span class="p-list-label"><span class="p-list-title">Lista agrupada</span></span></li>
      <li class="p-list-row"><span class="p-list-label"><span class="p-list-title">Superfície inset</span></span></li>
    </ul><p><button class="p-button p-button-touch-large p-button-primary" type="button">Botão</button></p>
    </body></html>`;
  // Route every URL through our rejecting callback. A narrow originWhitelist would
  // let react-native-webview hand other schemes to Linking.openURL before this callback.
  return <WebView source={{ html }} originWhitelist={['*']}
    onShouldStartLoadWithRequest={request => request.url === 'about:blank'}
    javaScriptEnabled={false} javaScriptCanOpenWindowsAutomatically={false}
    domStorageEnabled={false} allowFileAccess={false}
    allowFileAccessFromFileURLs={false} allowUniversalAccessFromFileURLs={false}
    webviewDebuggingEnabled={false} cacheEnabled={false} incognito
    sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false}
    onOpenWindow={() => { /* External windows have no allowed action. */ }}
    mixedContentMode="never" scrollEnabled={false} style={{ height: 320, backgroundColor: theme.background }} />;
}
