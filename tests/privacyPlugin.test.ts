const { applyPrivacyToActivity } = require('../plugins/withGuardianPrivacy');

it('aplica proteção antes de iniciar o React Native, com cobertura nativa de foco e sem duplicação', () => {
  const activity = `package com.ciclope.guardian
import android.os.Bundle
import com.facebook.react.ReactActivity
class MainActivity : ReactActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(null)
  }
}`;
  const modified = applyPrivacyToActivity(activity) as string;
  expect(modified.indexOf('window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)'))
    .toBeLessThan(modified.indexOf('super.onCreate(null)'));
  expect(modified).toContain('override fun onWindowFocusChanged(hasFocus: Boolean)');
  expect(modified).toContain('root.addView(cover');
  expect(modified).toContain('root.removeView(it)');
  expect(applyPrivacyToActivity(modified)).toBe(modified);
});
