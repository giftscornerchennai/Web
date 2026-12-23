#!/usr/bin/env node
/**
 * Regenerate favicons from public/brand/logo-source.pdf (gift-box crop, white background).
 * Requires: macOS `sips` or pre-rendered Logo.pdf.png beside the PDF, Python 3 + Pillow.
 *
 *   python3 -m pip install pillow   # once
 *   qlmanage -t -s 2048 -o public/brand public/brand/logo-source.pdf
 *   node scripts/regenerate-favicon-from-pdf.mjs
 */
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const brand = join(root, "public/brand");
const pdf = join(brand, "logo-source.pdf");
const render = join(brand, "Logo.pdf.png");

if (!existsSync(render)) {
  if (!existsSync(pdf)) {
    console.error("Missing public/brand/logo-source.pdf");
    process.exit(1);
  }
  execSync(`qlmanage -t -s 2048 -o "${brand}" "${pdf}"`, { stdio: "inherit" });
}

const py = `
from PIL import Image
from pathlib import Path

root = Path(${JSON.stringify(brand)})
im = Image.open(root / "Logo.pdf.png").convert("RGBA")
w, h = im.size
mark = im.crop((int(w * 0.04), int(h * 0.14), int(w * 0.40), int(h * 0.66)))
SIZE = 512
side = max(mark.width, mark.height)
pad = int(side * 0.1)
canvas = Image.new("RGBA", (side + 2 * pad, side + 2 * pad), (255, 255, 255, 255))
mx = pad + (side - mark.width) // 2
my = pad + (side - mark.height) // 2
canvas.paste(mark, (mx, my), mark)
site = canvas.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
site.save(root / "site-icon.png", optimize=True)
out = Path(${JSON.stringify(join(root, "public"))})
for px in (32, 48):
    site.resize((px, px), Image.Resampling.LANCZOS).save(out / f"favicon-{px}.png", optimize=True)
site.resize((48, 48), Image.Resampling.LANCZOS).save(out / "favicon.png", optimize=True)
site.resize((180, 180), Image.Resampling.LANCZOS).save(out / "apple-touch-icon.png", optimize=True)
site.resize((48, 48), Image.Resampling.LANCZOS).save(out / "favicon.ico", format="ICO", sizes=[(48, 48)])
print("Favicons updated from logo-source.pdf")
`;

execSync(`python3 -c ${JSON.stringify(py)}`, { stdio: "inherit", cwd: root });