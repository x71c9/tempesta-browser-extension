// Writes the extension icons: a light eight-pointed star on a dark circle.
//   icons/icon-toolbar.svg  16 and 32 px, the circle fills the square
//   icons/icon.svg          48 and 128 px, a 112 px circle in 128 px, as the
//                           Chrome Web Store guidelines ask for round icons
// Usage: node scripts/icon-svgs.mjs, then scripts/icons for the PNG files
import { writeFileSync } from "node:fs";

const BACKGROUND = "#242424";
const STAR = "#d0d0d0";

// Outer radius of the horizontal, vertical and diagonal points, inner radius
const POINTS = { horizontal: 51, vertical: 46, diagonal: 27, inner: 14.5 };

function star(scale) {
  const outer = (angle) =>
    angle % 180 === 0
      ? POINTS.horizontal
      : angle % 90 === 0
        ? POINTS.vertical
        : POINTS.diagonal;
  const points = [];
  for (let i = 0; i < 16; i++) {
    const angle = i * 22.5;
    const radius = (i % 2 === 0 ? outer(angle) : POINTS.inner) * scale;
    const t = (angle * Math.PI) / 180;
    points.push(
      `${(64 + radius * Math.cos(t)).toFixed(2)} ${(64 - radius * Math.sin(t)).toFixed(2)}`,
    );
  }
  return `M${points.join(" L")} Z`;
}

function icon(radius) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <circle cx="64" cy="64" r="${radius}" fill="${BACKGROUND}"/>
  <path fill="${STAR}" d="${star(radius / 64)}"/>
</svg>
`;
}

const root = new URL("..", import.meta.url).pathname;
writeFileSync(`${root}icons/icon-toolbar.svg`, icon(64));
writeFileSync(`${root}icons/icon.svg`, icon(56));
