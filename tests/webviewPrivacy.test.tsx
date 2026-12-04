import React from 'react';
import { Linking } from 'react-native';
import { render } from '@testing-library/react-native';
import { WebView } from 'react-native-webview';
import { PuppertinoPreview } from '../src/components/guardian/PuppertinoPreview';
// Exercise the library's real URL dispatch, without pulling its legacy source types into app typechecking.
const { createOnShouldStartLoadWithRequest } = require('../node_modules/react-native-webview/src/WebViewShared');

jest.mock('react-native-webview', () => ({ WebView: jest.fn(() => null) }));
jest.mock('../src/providers/GuardianProvider', () => ({ useGuardian: () => ({ theme: {
  primary: '#D9A94F', background: '#0B090D', text: '#F5E8D4', surface: '#1A1519',
} }) }));

it('recusa navegação externa, scripts, armazenamento, acesso a arquivos, depuração e janelas externas', async () => {
  await render(<PuppertinoPreview />);
  const props = jest.mocked(WebView).mock.calls[0][0];
  const canOpen = jest.spyOn(Linking, 'canOpenURL');
  const loadRequest = jest.fn();
  const nativeHandler = createOnShouldStartLoadWithRequest(loadRequest, props.originWhitelist!, props.onShouldStartLoadWithRequest);
  const allows = props.onShouldStartLoadWithRequest!;
  for (const url of ['https://example.invalid', 'http://localhost', 'file:///secret',
    'javascript:alert(1)', 'data:text/html,example', 'intent://example', 'about:blank#external']) {
    expect(allows({ url } as Parameters<typeof allows>[0])).toBe(false);
    nativeHandler({ nativeEvent: { url, lockIdentifier: 1 } });
    expect(loadRequest).toHaveBeenLastCalledWith(false, url, 1);
  }
  expect(canOpen).not.toHaveBeenCalled();
  canOpen.mockRestore();
  expect(allows({ url: 'about:blank' } as Parameters<typeof allows>[0])).toBe(true);
  expect(props.javaScriptEnabled).toBe(false);
  expect(props.domStorageEnabled).toBe(false);
  expect(props.allowFileAccess).toBe(false);
  expect(props.allowFileAccessFromFileURLs).toBe(false);
  expect(props.allowUniversalAccessFromFileURLs).toBe(false);
  expect(props.webviewDebuggingEnabled).toBe(false);
  expect(props.mixedContentMode).toBe('never');
  expect(props.onMessage).toBeUndefined();
  expect(props.injectedJavaScript).toBeUndefined();
  expect(props.javaScriptCanOpenWindowsAutomatically).toBe(false);
  const html = (props.source as { html: string }).html;
  for (const directive of ["default-src 'none'", "script-src 'none'", "connect-src 'none'",
    "frame-src 'none'", "object-src 'none'", "base-uri 'none'"]) expect(html).toContain(directive);
});
