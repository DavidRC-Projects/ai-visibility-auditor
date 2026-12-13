import { readFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

import {
  scoreBandForVisibility,
  type ScoreBand,
} from "./paths";

async function rasterizeBrandSvg(band: ScoreBand): Promise<Uint8Array> {
  const svgPath = path.join(
    process.cwd(),
    "public",
    "brand",
    `score-${band}.svg`,
  );
  const svg = await readFile(svgPath);
  const png = await sharp(svg).resize(240, 240).png().toBuffer();
  return new Uint8Array(png);
}

export async function loadScoreBandPng(score: number): Promise<Uint8Array> {
  const band = scoreBandForVisibility(score);
  return rasterizeBrandSvg(band);
}