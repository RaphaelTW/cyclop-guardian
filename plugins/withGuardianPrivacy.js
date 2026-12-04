const { withMainActivity } = require('expo/config-plugins');
const { mergeContents } = require('@expo/config-plugins/build/utils/generateCode');

function applyPrivacyToActivity(contents) {
  let next = mergeContents({
    src: contents,
    tag: 'guardian-privacy-imports',
    newSrc: 'import android.graphics.Color\nimport android.view.View\nimport android.view.ViewGroup\nimport android.view.WindowManager',
    anchor: /^import android\.os\.Bundle$/m,
    offset: 1,
    comment: '//',
  }).contents;
  next = mergeContents({
    src: next,
    tag: 'guardian-secure-window',
    newSrc: '    window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)',
    anchor: /super\.onCreate\(null\)/,
    offset: 0,
    comment: '//',
  }).contents;
  return mergeContents({
    src: next,
    tag: 'guardian-focus-cover',
    newSrc: `  private var guardianPrivacyCover: View? = null

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    val root = window.decorView as? ViewGroup ?: return
    if (!hasFocus && guardianPrivacyCover == null) {
      val cover = View(this).apply {
        setBackgroundColor(Color.BLACK)
        isClickable = true
        importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_YES
        contentDescription = "Ciclope Guardian"
        elevation = 100000f
      }
      guardianPrivacyCover = cover
      root.addView(cover, ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
    } else if (hasFocus) {
      guardianPrivacyCover?.let { root.removeView(it) }
      guardianPrivacyCover = null
    }
  }`,
    anchor: /class MainActivity\s*:\s*ReactActivity\(\)\s*\{/,
    offset: 1,
    comment: '//',
  }).contents;
}

module.exports = function withGuardianPrivacy(config) {
  return withMainActivity(config, config => {
    if (config.modResults.language !== 'kt') throw new Error('Guardian privacy requires Kotlin MainActivity.');
    config.modResults.contents = applyPrivacyToActivity(config.modResults.contents);
    return config;
  });
};
module.exports.applyPrivacyToActivity = applyPrivacyToActivity;
