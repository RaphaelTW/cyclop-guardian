import React, { useCallback, useEffect, useRef } from 'react';
import { WebView } from 'react-native-webview';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWindowDimensions } from 'react-native';
import { useGuardian } from '../../providers/GuardianProvider';
import { validateBridge } from '../../security/bridge';
import { cssTokens } from '../../themes/tokens';
import { LOCAL_HTML } from './bundle';
const source = { html: LOCAL_HTML, baseUrl: 'about:blank' };
export function VaultView() {
  const { rows, theme, state, lock, touch } = useGuardian();
  const web = useRef<WebView<object>>(null);
  const { fontScale } = useWindowDimensions();
  const update = useCallback(() => {
    web.current?.postMessage(
      JSON.stringify({ rows, tokens: cssTokens(theme), dark: theme.dark, fontScale }),
    );
  }, [rows, theme, fontScale]);
  useEffect(update, [update]);
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <WebView<object>
        ref={web}
        source={source}
        originWhitelist={['*']}
        onLoadEnd={update}
        onShouldStartLoadWithRequest={(r) => r.url === 'about:blank'}
        onMessage={(event) => {
          const action = validateBridge(event.nativeEvent.data, rows, state === 'UNLOCKED');
          if (!action) return;
          touch();
          if (action.action === 'ready') update();
          if (action.action === 'open')
            router.push({ pathname: '/credential/details', params: { id: action.id } });
          if (action.action === 'add') router.push('/credential/new');
          if (action.action === 'backup') router.push('/(tabs)/backup');
          if (action.action === 'lock') lock();
        }}
        javaScriptEnabled
        domStorageEnabled={false}
        cacheEnabled={false}
        incognito
        allowFileAccess={false}
        allowFileAccessFromFileURLs={false}
        allowUniversalAccessFromFileURLs={false}
        sharedCookiesEnabled={false}
        thirdPartyCookiesEnabled={false}
        mixedContentMode="never"
        webviewDebuggingEnabled={__DEV__}
        setSupportMultipleWindows={false}
        allowsLinkPreview={false}
        textInteractionEnabled
        mediaPlaybackRequiresUserAction
        style={{ backgroundColor: theme.background }}
      />
    </SafeAreaView>
  );
}
