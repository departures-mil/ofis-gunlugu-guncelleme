// Yayın kapısı: bu denetimlerden biri bile geçmezse kurulum derlenmez ve sürüm yayınlanmaz.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

let fails = 0;
const ok = (c, m) => { if (c) console.log('✓', m); else { console.error('✗', m); fails++; } };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');

const im = JSON.parse(fs.readFileSync('yayin/imza.json', 'utf8'));
const notes = JSON.parse(fs.readFileSync('yayin/notlar.json', 'utf8'));
const ap = JSON.parse(fs.readFileSync('yayin/apk.json', 'utf8'));
const zip = fs.readFileSync('yayin/paket.zip');
const apk = fs.readFileSync('yayin/telefon.apk');

ok(sha(zip) === im.sha256 && zip.length === im.size, 'paket.zip SHA-256 ve boyut imza.json ile aynı');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
if (process.platform === 'win32') execFileSync('tar', ['-xf', 'yayin/paket.zip', '-C', tmp]);
else execFileSync('unzip', ['-q', 'yayin/paket.zip', '-d', tmp]);
const pkg = JSON.parse(fs.readFileSync(path.join(tmp, 'package.json'), 'utf8'));
ok(parseInt(pkg.version, 10) === im.version, `package.json iç sürüm ${pkg.version} = ${im.version}`);
ok(String(pkg.productName).includes(im.label), `productName ${pkg.productName} ⊃ ${im.label}`);
ok(/^v\d+\.\d+\.\d+$/.test(im.label), 'sürüm adı vX.Y.Z');
ok(fs.readFileSync(path.join(tmp, 'src/vendor/web-api.js'), 'utf8').includes(`WI="${im.version}.0.0"`), 'telefon sürüm sabiti (WI)');
ok(fs.readFileSync(path.join(tmp, 'src/index.html'), 'utf8').includes(im.label), 'index.html sürüm adı');
const key = require(path.join(tmp, 'lib/update-key.js'));
ok(crypto.verify('sha256', Buffer.from(`OG-GUNCELLEME\n${im.version}\n${im.sha256}`), { key, dsaEncoding: 'der' }, Buffer.from(im.sig, 'base64')),
  'program sahibinin ECDSA imzası geçerli');
ok(['tr', 'en', 'ar'].every(l => typeof notes[l] === 'string' && notes[l].trim()), 'sürüm notları TR/EN/AR');
ok(sha(apk) === ap.sha256 && apk.length === ap.size, 'telefon.apk SHA-256 ve boyut apk.json ile aynı');
ok(ap.label === im.label, `APK sürüm adı ${ap.label} = ${im.label}`);
ok(apk.slice(0, 2).toString() === 'PK', 'APK bir zip arşivi');

// Ortak Gemini anahtarı programda olmamalı (kimse program sahibinin kotasını kullanmaz)
const ceviri = fs.readFileSync(path.join(tmp, 'src/vendor/ceviri.js'), 'utf8');
ok(!/key:\s*'AQ\.[A-Za-z0-9_-]{20,}'/.test(ceviri), 'ceviri.js içinde ortak Gemini anahtarı yok');

// Yama uygulayıcı (masaüstü) — gidiş/dönüş
const { applyFcd1, makeFcd1 } = require(path.join(tmp, 'lib/fcd1.js'));
const a = crypto.randomBytes(5000), b = Buffer.concat([a.subarray(0, 3000), Buffer.from('yeni'), a.subarray(3200)]);
ok(applyFcd1(a, makeFcd1(a, b, [['copy', 0, 3000], ['data', Buffer.from('yeni')], ['copy', 3200, 1800]])).equals(b), 'FCD1 uygulayıcı');
const gh = require(path.join(tmp, 'lib/gh-update.js'));
ok(gh.REPO === process.env.GITHUB_REPOSITORY || !process.env.GITHUB_REPOSITORY, `istemci deposu ${gh.REPO}`);

if (fails) { console.error(`${fails} denetim başarısız — yayın yapılmadı`); process.exit(1); }
console.log('Tüm denetimler geçti.');
