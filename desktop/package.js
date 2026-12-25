// Makes the Windows app and puts it in a folder that is ready to upload to Steam.
const fs = require('fs'), path = require('path');
const at = (...p) => path.join(__dirname, ...p), stage = at('out', 'app'), kit = at('out', 'dogear-duel-steam');
const pkg = JSON.parse(fs.readFileSync(at('package.json'), 'utf8'));

(async () => {
  const { packager } = await import('@electron/packager');
  // Only what the game needs goes in: no tests, tools or Mac and Linux files.
  fs.mkdirSync(stage, { recursive: true });
  for (const f of ['main.js', 'preload.js', 'saves.js', 'game']) fs.cpSync(at(f), path.join(stage, f), { recursive: true });
  for (const f of ['package.json', 'index.js', 'LICENSE', 'dist/win64/steam_api64.dll', 'dist/win64/steamworksjs.win32-x64-msvc.node']) fs.cpSync(at('node_modules/steamworks.js', f), path.join(stage, 'node_modules/steamworks.js', f));
  const { name, productName, version, description, author, main } = pkg;
  fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify({ name, productName, version, description, author, main }, null, 2));
  const [built] = await packager({
    dir: stage, out: at('out'), name: 'Dogear Duel', executableName: 'DogearDuel', platform: 'win32', arch: 'x64', overwrite: true, prune: false,
    electronVersion: require('electron/package.json').version, icon: at('icon.ico'), appVersion: version, buildVersion: version,
    asar: { unpack: '**/*.{node,dll}' }, appCopyright: 'Copyright (C) 2026 Ian McGonigal',
    win32metadata: { CompanyName: 'Ian McGonigal', FileDescription: 'Dogear Duel', ProductName: 'Dogear Duel', InternalName: 'DogearDuel', OriginalFilename: 'DogearDuel.exe' }
  });
  fs.cpSync(built, path.join(kit, 'game'), { recursive: true });
  for (const f of ['app_build.vdf', 'upload.bat', 'START-HERE.md', 'achievements']) fs.cpSync(at('steam', f), path.join(kit, f), { recursive: true });
  console.log('Ready:', kit);
})().catch(e => { console.error(e); process.exit(1); });
