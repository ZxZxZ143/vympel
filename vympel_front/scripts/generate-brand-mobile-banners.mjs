import {mkdir, readFile, writeFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
import sharp from "sharp";

// The phone hero shows only the centre of the wide brand banner (object-cover). The widest phone frame is
// 639x360 CSS px, so a centred 16:9 crop keeps exactly the same framing at roughly half the bytes or less.
const FRAME_RATIO = 16 / 9;
const MAX_HEIGHT = 1000;
const BANNERS = {
    romanson: "Romanson_brand_banner.webp",
    adriatica: "Adriatica_brand_banner.jpg",
    appella: "Appella_brand_banner.jpg",
    "pierre-ricaud": "PIERRE_RICAUD_brand_banner.webp",
    rhythm: "Rhythm_brand_banner.webp",
    "royal-london": "Royal_london_brand_banner.webp",
};

const publicRoot = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "public");
const output = path.join(publicRoot, "mobile-banners");
await mkdir(output, {recursive: true});
for (const [slug, name] of Object.entries(BANNERS)) {
    const input = await readFile(path.join(publicRoot, name));
    const {width, height} = await sharp(input).metadata();
    const cropWidth = Math.min(width, Math.ceil(height * FRAME_RATIO));
    const data = await sharp(input)
        .extract({left: Math.round((width - cropWidth) / 2), top: 0, width: cropWidth, height})
        .resize({height: Math.min(height, MAX_HEIGHT)})
        .webp({quality: 80, effort: 6})
        .toBuffer();
    if (data.length >= input.length) throw new Error(`Mobile banner is not smaller than its original: ${name}`);
    await writeFile(path.join(output, `${slug}.webp`), data);
    console.log(`${slug}: ${Math.round(input.length / 1024)} KB -> ${Math.round(data.length / 1024)} KB`);
}
