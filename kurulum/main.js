// Başlatıcı: uygulama içinden yüklenmiş bir güncelleme varsa onu, yoksa kurulu sürümü çalıştırır.
// Güncellemeler %APPDATA%\Ofis Günlüğü\guncelleme\vN klasöründe durur; kayıtlar ve ayarlar etkilenmez.
// Bu dosya güncellemeyle değişmez (kabuk); bu yüzden olabildiğince küçük ve hatasız tutulur.
const { app } = require('electron');
const path = require('path');
const fs = require('fs');

const BUILTIN = require('./package.json');
const UPD = path.join(app.getPath('appData'), 'Ofis Günlüğü', 'guncelleme');
const ACTIVE = path.join(UPD, 'aktif.json');
global.__ogShell = { dir: __dirname, version: parseInt(BUILTIN.version, 10) || 0, native: BUILTIN.ogNative || 0, updDir: UPD };

function pick() {
  let a;
  try { a = JSON.parse(fs.readFileSync(ACTIVE, 'utf8')); } catch { return null; }
  const dir = path.join(UPD, String(a.dir || ''));
  if (!(a.version > global.__ogShell.version) || !fs.existsSync(path.join(dir, 'app-main.js'))) return null;
  // İki açılışta üst üste arayüz yüklenemediyse güncelleme bırakılır, kurulu sürüme dönülür
  if ((a.tries || 0) >= 2) { try { fs.renameSync(ACTIVE, ACTIVE + '.bozuk'); } catch {} return null; }
  a.tries = (a.tries || 0) + 1;
  try { fs.writeFileSync(ACTIVE, JSON.stringify(a)); } catch {}
  return dir;
}

const dir = pick();
let loaded = false;
if (dir) {
  // Güncellemedeki kod, kurulu sürümün node_modules klasörünü kullanır
  process.env.NODE_PATH = path.join(__dirname, 'node_modules');
  require('module').Module._initPaths();
  try { require(path.join(dir, 'app-main.js')); loaded = true; }
  catch (e) {
    try { fs.renameSync(ACTIVE, ACTIVE + '.bozuk'); } catch {}
    app.relaunch(); app.exit(0); loaded = true;
  }
}
if (!loaded) require('./app-main.js');
