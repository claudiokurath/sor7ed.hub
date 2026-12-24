// Browser and home-screen icons from the owner's supplied Keep It logo; nothing is redrawn.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const save = (path, data) => writeFile(new URL(path, root), data);
const png = image => image.png({ palette: true, quality: 95, compressionLevel: 9 }).toBuffer();
const SIZE = 1620; // twice the artwork's 810-unit canvas
const square = await sharp(await readFile(new URL('brand/keep-it-icon-master.svg', root)), { limitInputPixels: false })
  .resize(SIZE, SIZE).flatten({ background: '#FFBA2E' }).png().toBuffer();
const yellow = await sharp(square).extract({ left: 4, top: 4, width: 1, height: 1 }).raw().toBuffer();
const background = { r: yellow[0], g: yellow[1], b: yellow[2] };

// Tabs show the ringed circle alone. Its bounds come from the artwork's own clip path.
const left = 30, top = 17, width = 1564;
const ring = await sharp(square).extract({ left, top, width, height: width })
  .composite([{ input: Buffer.from(`<svg width="${width}" height="${width}"><circle cx="${width / 2}" cy="${width / 2}" r="${width / 2 - 1}"/></svg>`), blend: 'dest-in' }])
  .png().toBuffer();
const circle = size => png(sharp(ring).resize(size));
for (const app of ['web/src/app', 'planet/app']) {
  await save(`${app}/icon.png`, await circle(512));
  // Phones round the corners themselves and show transparency as black, so keep the yellow square.
  await save(`${app}/apple-icon.png`, await png(sharp(square).resize(180)));
}
// Android may crop to the middle 80%, so the ring sits inside that area.
for (const size of [180, 192, 512]) {
  const badge = await sharp(ring).resize(Math.round(size * .8)).png().toBuffer();
  await save(`planet/public/app-icons/sor7ed-${size}.png`, await png(sharp({ create: { width: size, height: size, channels: 3, background } })
    .composite([{ input: badge, gravity: 'center' }])));
}
// ICO container with PNG entries.
const entries = await Promise.all([16, 32, 48].map(async size => ({
  // Full colour: palette PNGs lose their transparency inside an ICO.
  size, data: await sharp(ring).resize(size).ensureAlpha().png({ palette: false, compressionLevel: 9 }).toBuffer(),
})));
const header = Buffer.alloc(6 + entries.length * 16);
header.writeUInt16LE(1, 2); header.writeUInt16LE(entries.length, 4);
let offset = header.length;
entries.forEach(({ size, data }, i) => {
  const at = 6 + i * 16;
  header[at] = header[at + 1] = size;
  header.writeUInt16LE(1, at + 4); header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(data.length, at + 8); header.writeUInt32LE(offset, at + 12);
  offset += data.length;
});
const ico = Buffer.concat([header, ...entries.map(entry => entry.data)]);
for (const app of ['web/src/app', 'planet/app']) await save(`${app}/favicon.ico`, ico);
console.log('Exported the Keep It favicon and home-screen icons.');
