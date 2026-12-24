// Exact exports of the owner's supplied Keep It artwork for release packages.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
const root = new URL('../', import.meta.url);
const source = await readFile(new URL('brand/keep-it-icon-master.svg', root));
for (const [path,size] of [['mobile/assets/images/icon.png',1024],...[16,32,48,128].map(size=>[`extension/icons/scribble-${size}.png`,size])]) {
 const data=await sharp(source).resize(size,size).flatten({background:'#FFBA2E'}).removeAlpha().png({compressionLevel:9}).toBuffer();
 await writeFile(new URL(path,root),data);
}
console.log('Exported original Keep It heart artwork for mobile and browser packages.');
