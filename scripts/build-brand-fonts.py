"""Build small, isolated brand faces from the existing OFL assets (fonttools[woff])."""
from pathlib import Path
import hashlib, json
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
output = root / 'public/fonts/console-brand'
output.mkdir(exist_ok=True)
latin = set(range(32, 127))
faces = [
    ('brand/Fraunces-Variable.ttf', 'heading.woff2', 'Console Brand Heading', latin),
    ('brand/ResourceHanRoundedCN-Regular.woff2', 'caption.woff2', 'Console Brand Caption', set(map(ord, '服务控制台'))),
    ('inter/Inter-Variable.ttf', 'ui.woff2', 'Console Brand UI', latin),
]
provenance = []
for source, filename, family, unicodes in faces:
    path = root / 'public/fonts' / source
    font = TTFont(path)
    options = subset.Options()
    options.flavor = 'woff2'
    options.name_IDs = ['*']
    options.name_legacy = True
    options.name_languages = ['*']
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=unicodes)
    sub.subset(font)
    # Private derivative names avoid global font-face collisions and reserved names.
    for record in font['name'].names:
        if record.nameID in (1, 4, 6, 16, 21, 25):
            value = family.replace(' ', '') if record.nameID in (6, 25) else family
            record.string = value.encode(record.getEncoding())
    font.flavor = 'woff2'
    target = output / filename
    font.save(target)
    provenance.append({'source': source, 'sourceSha256': hashlib.sha256(path.read_bytes()).hexdigest(),
                       'file': filename, 'sha256': hashlib.sha256(target.read_bytes()).hexdigest(),
                       'family': family, 'bytes': target.stat().st_size, 'unicodes': sorted(unicodes)})
(output / 'provenance.json').write_text(json.dumps(provenance, indent=2) + '\n')
print(json.dumps({'bytes': sum(x['bytes'] for x in provenance), 'files': len(provenance)}))
