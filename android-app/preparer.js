// Prépare le projet Android créé par « npx cap add android » : icônes, version, signature, permissions.
const fs = require('fs'), path = require('path');
const A = path.join(__dirname, 'android', 'app'), V = require('./package.json').version;
const code = V.split('.').map(Number).reduce((a, n) => a * 100 + n, 0);
let g = fs.readFileSync(path.join(A, 'build.gradle'), 'utf8');
g = g.replace(/versionCode \d+/, 'versionCode ' + code).replace(/versionName "[^"]*"/, 'versionName "' + V + '"');
if (!/signingConfigs/.test(g)) g = g.replace(/buildTypes \{\s*release \{/, m => "signingConfigs {\n        release {\n            storeFile file('../../cle/elhana.jks')\n            storePassword System.getenv('ELHANA_KS_PASS')\n            keyAlias 'elhana'\n            keyPassword System.getenv('ELHANA_KS_PASS')\n        }\n    }\n    " + m + "\n            signingConfig signingConfigs.release");
if (!/signingConfig signingConfigs\.release/.test(g)) throw new Error('signature non ajoutée');
fs.writeFileSync(path.join(A, 'build.gradle'), g);
// le numéro affiché dans l'application suit toujours package.json
const W = path.join(__dirname, 'www', 'app.js'); fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/const VERSION = '[^']*';/, "const VERSION = '" + V + "';"));
const man = path.join(A, 'src', 'main', 'AndroidManifest.xml'); let m = fs.readFileSync(man, 'utf8');
if (!/android\.permission\.CAMERA/.test(m)) m = m.replace(/<\/manifest>/, '    <uses-permission android:name="android.permission.CAMERA" />\n</manifest>');
if (!/android\.permission\.VIBRATE/.test(m)) m = m.replace(/<\/manifest>/, '    <uses-permission android:name="android.permission.VIBRATE" />\n</manifest>');
if (!/mlkit\.vision\.DEPENDENCIES/.test(m)) m = m.replace(/<\/application>/, '        <meta-data android:name="com.google.mlkit.vision.DEPENDENCIES" android:value="barcode_ui" />\n    </application>');
// 1.3.9 : widget « Raccourcis » (2 x 2) sur l'écran d'accueil
if (!/WidgetRaccourcis/.test(m)) m = m.replace(/<\/application>/, '        <receiver android:name=".WidgetRaccourcis" android:exported="false" android:label="Raccourcis Superette">\n            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n            <meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_raccourcis_info" />\n        </receiver>\n    </application>');
if (!/WidgetRaccourcis/.test(m)) throw new Error('widget non ajouté au manifeste');
// 1.7.0 : widget « Feuille de caisse » (4 x 2)
if (!/WidgetCaisse/.test(m)) m = m.replace(/<\/application>/, '        <receiver android:name=".WidgetCaisse" android:exported="false" android:label="Feuille de caisse">\n            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n            <meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_caisse_info" />\n        </receiver>\n    </application>');
// 1.7.1 : petite fenêtre de saisie ouverte par le widget
if (!/SaisieCaisse/.test(m)) m = m.replace(/<\/application>/, '        <activity android:name=".SaisieCaisse" android:exported="false" android:theme="@style/SaisieCaisse" android:label="Feuille de caisse" android:taskAffinity="" android:excludeFromRecents="true" android:windowSoftInputMode="stateVisible|adjustResize" />\n    </application>');
if (!/WidgetCaisse/.test(m) || !/SaisieCaisse/.test(m)) throw new Error('widget caisse non ajouté au manifeste');
// 1.8.0 : widget « Bon de commande » (liste) et sa petite fenêtre
if (!/WidgetBon/.test(m)) m = m.replace(/<\/application>/, '        <receiver android:name=".WidgetBon" android:exported="false" android:label="Bon de commande">\n            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n            <meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_bon_info" />\n        </receiver>\n        <service android:name=".ListeBon" android:exported="false" android:permission="android.permission.BIND_REMOTEVIEWS" />\n        <activity android:name=".SaisieBon" android:exported="false" android:theme="@style/SaisieCaisse" android:label="Bon de commande" android:taskAffinity="" android:excludeFromRecents="true" android:windowSoftInputMode="stateVisible|adjustResize" />\n    </application>');
if (!/WidgetBon/.test(m) || !/ListeBon/.test(m) || !/SaisieBon/.test(m)) throw new Error('widget bon non ajouté au manifeste');
fs.writeFileSync(man, m);
{ const J = path.join(A, 'src', 'main', 'java', 'tn', 'elhana', 'superette'); if (!fs.existsSync(path.join(J, 'MainActivity.java'))) throw new Error('MainActivity introuvable : ' + J);
  fs.copyFileSync(path.join(__dirname, 'natif', 'WidgetRaccourcis.java'), path.join(J, 'WidgetRaccourcis.java'));
  for (const f of ['WidgetCaisse.java', 'CaisseDonnees.java', 'SaisieCaisse.java', 'WidgetBon.java', 'ListeBon.java', 'BonDonnees.java', 'SaisieBon.java']) fs.copyFileSync(path.join(__dirname, 'natif', f), path.join(J, f));
  // en quittant l'application, le widget « Feuille de caisse » affiche les derniers montants
  const MA = path.join(J, 'MainActivity.java'); let a = fs.readFileSync(MA, 'utf8');
  if (!/WidgetCaisse/.test(a)) a = a.replace(/extends BridgeActivity\s*\{\s*\}/, 'extends BridgeActivity {\n    @Override\n    public void onStop() {\n        super.onStop();\n        WidgetCaisse.maj(getApplicationContext());\n        WidgetBon.maj(getApplicationContext());\n    }\n}');
  if (!/WidgetBon/.test(a)) throw new Error('MainActivity : mise à jour du widget non ajoutée'); fs.writeFileSync(MA, a); }
const R = path.join(A, 'src', 'main', 'res'), S = path.join(__dirname, 'res');
for (const d of fs.readdirSync(S)) for (const f of fs.readdirSync(path.join(S, d))) { fs.mkdirSync(path.join(R, d), { recursive: true }); fs.copyFileSync(path.join(S, d, f), path.join(R, d, f)); }
const bg = path.join(R, 'values', 'ic_launcher_background.xml');
fs.writeFileSync(bg, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FFFFFF</color>\n</resources>\n');
const sty = path.join(R, 'values', 'styles.xml'); if (fs.existsSync(sty)) { let s = fs.readFileSync(sty, 'utf8'); if (!/colorPrimaryDark/.test(s)) s = s.replace(/(<style name="AppTheme"[^>]*>)/, '$1\n        <item name="colorPrimaryDark">#0f2a44</item>\n        <item name="android:statusBarColor">#0f2a44</item>'); fs.writeFileSync(sty, s); }
console.log('Projet préparé : version ' + V + ' (code ' + code + ')');
