from hashlib import sha256
from pathlib import Path
import json
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
out = root / 'dist'
out.mkdir(exist_ok=True)

paths = ['style.css', 'arena.css', 'platform-bridge.js', 'script.js', 'arena.js', 'effects.js', 'expeditions.js', 'journal.js', 'tactics.js', 'expeditions.css', 'wishes.js', 'collection.css', 'armory.js', 'guild.js', 'guild.css', 'pixel.css', 'motion.css', 'assets/world/ArenaPixel.ttf']
for directory in ['world', 'characters', 'mobs', 'gears']:
    for path in sorted((root / 'assets' / directory).iterdir()):
        if path.suffix in {'.png', '.webp', '.wav'}:
            paths.append(path.relative_to(root).as_posix())

for variant in ['html5', 'yandex', 'pwa']:
    platform = 'yandex' if variant == 'yandex' else 'none'
    page = (root / 'index.html').read_text().replace('<html lang="ru">', f'<html lang="ru" data-platform="{platform}">')
    files = {path: (root / path).read_bytes() for path in paths}
    if variant == 'pwa':
        page = page.replace('</head>', '''    <link rel="manifest" href="manifest.webmanifest">
    <link rel="apple-touch-icon" href="assets/world/icon-192.png">
</head>''').replace('</body>', '''<script>
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(console.error);
}
</script>
</body>''')
        files['manifest.webmanifest'] = (root / 'manifest.webmanifest').read_bytes()
    files['index.html'] = page.encode()
    if variant == 'pwa':
        worker = (root / 'sw.js').read_bytes()
        digest = sha256(worker)
        for name, data in files.items():
            digest.update(name.encode())
            digest.update(data)
        header = f'const version = "{digest.hexdigest()[:16]}";\nconst files = {json.dumps(list(files))};\n'
        files['sw.js'] = header.encode() + worker
    target = out / f'waifu-arena-{variant}.zip'
    with ZipFile(target, 'w', ZIP_DEFLATED) as bundle:
        for name, data in files.items():
            bundle.writestr(name, data)
    print(target.name, target.stat().st_size)
