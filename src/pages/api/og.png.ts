import type { APIRoute } from "astro";
import { Resvg } from "@resvg/resvg-js";
import path from "node:path";
import { fetchServerRates } from "../../scripts/exchange-rates";
import { barSegments } from "../../scripts/flow";
import { formatTenge, formatUsdEur } from "../../scripts/format";
import { calculate, copyFor, parseCalcParams } from "../../scripts/params";

export const prerender = false;

// Same palette as the dark theme in global.css
const COLORS = {
  page: "#151a18",
  surface: "#1d2421",
  inset: "#151a18",
  chip: "#27302c",
  border: "#29322e",
  borderStrong: "#3a4540",
  text: "#e6ebe8",
  textSecondary: "#a6b0ab",
  textMuted: "#78837d",
  net: "#4fc596",
  pension: "#6c9de0",
  health: "#e07b4f",
  incomeTax: "#b4532a",
};

const BAR_WIDTH = 950;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Bundled with the deployed function through includeFiles in astro.config.mjs
const FONT_FILES = ["Regular", "Medium", "Bold"].map((weight) =>
  path.resolve(`public/fonts/Roboto-${weight}.ttf`),
);

interface TextStyle {
  size: number;
  color: string;
  weight?: 400 | 500 | 700;
  anchor?: "start" | "middle" | "end";
}

function text(x: number, y: number, content: string, style: TextStyle): string {
  const { size, color, weight = 500, anchor = "start" } = style;
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${escapeXml(content)}</text>`;
}

function box(x: number, y: number, width: number, height: number, radius: number, fill: string, stroke = COLORS.border): string {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
}

function group(x: number, y: number, ...children: string[]): string {
  return `<g transform="translate(${x}, ${y})">${children.join("\n")}</g>`;
}

export const GET: APIRoute = async ({ url }) => {
  const params = parseCalcParams(url.searchParams);
  const { amount, mode, locale, useDeduction } = params;
  const b = calculate(params);
  const { header, calculator, og } = copyFor(params);
  const rates = await fetchServerRates();

  const money = (value: number) => formatTenge(value, locale);
  const fx = (value: number) => `≈ ${formatUsdEur(value, rates)}`;
  const percent = (value: number) => `${((value / b.grossSalary) * 100).toFixed(1)}%`;
  const shortYearly = (monthly: number) => {
    const yearly = monthly * 12;
    const short = yearly >= 1e6 ? `${(yearly / 1e6).toFixed(1)}M` : `${Math.round(yearly / 1e3)}K`;
    return `${short} ₸ ${og.perYear}`;
  };

  const titleBar = group(
    90,
    38,
    // Same mark as public/favicon.svg
    `<g transform="scale(${52 / 32})"><rect width="32" height="32" rx="7" fill="${COLORS.net}"/><path fill="#0c100f" d="M6 6h20v4H6zM6 12h20v4h-8v10h-4V16H6z"/></g>`,
    `<text x="68" y="26" fill="${COLORS.text}" font-size="25" font-weight="700">${escapeXml(header.title)}<tspan fill="${COLORS.net}">.work</tspan></text>`,
    text(68, 46, header.subtitle, { size: 13, color: COLORS.textSecondary, weight: 400 }),
    text(1020, 30, "tenge.work", { size: 15, color: COLORS.textSecondary, anchor: "end" }),
  );

  const inputLabel = mode === "net" ? calculator.monthlyNet : calculator.monthlyGross;
  const inputBar = group(
    35,
    20,
    box(0, 0, 950, 50, 8, COLORS.inset),
    `<rect x="8" y="8" width="175" height="34" rx="5" fill="${COLORS.chip}"/>`,
    text(95, 30, mode === "net" ? calculator.netMode : calculator.grossMode, { size: 13, color: COLORS.text, weight: 700, anchor: "middle" }),
    // One text element, so the amount follows the label at any length
    `<text x="200" y="32" font-weight="500" fill="${COLORS.textSecondary}" font-size="13">${escapeXml(inputLabel)}: <tspan fill="${COLORS.text}" font-size="18" font-weight="700">${escapeXml(money(amount))}</tspan></text>`,
    box(770, 9, 170, 32, 5, "none", COLORS.borderStrong),
    text(855, 30, useDeduction ? og.deductionBadge : og.noDeductionBadge, { size: 12, color: COLORS.textSecondary, anchor: "middle" }),
  );

  const salaryCard = (x: number, value: number, color: string, labels: { monthly: string; yearly: string; note: string }) => {
    const yearly = money(value * 12);
    return group(
      x,
      88,
      box(0, 0, 460, 240, 8, COLORS.inset),
      text(24, 32, `${labels.monthly}:`, { size: 13, color: COLORS.textSecondary }),
      text(24, 68, money(value), { size: 30, color, weight: 700 }),
      text(24, 90, `${fx(value)} ${og.perMonth}`, { size: 13, color: COLORS.textMuted }),
      group(
        18,
        110,
        box(0, 0, 424, 110, 6, COLORS.surface),
        text(16, 28, labels.yearly, { size: 13, color }),
        // Billions need a smaller size to leave room for the converted amount
        text(16, 68, yearly, { size: yearly.length > 13 ? 22 : 30, color: COLORS.text, weight: 700 }),
        text(408, 66, fx(value * 12), { size: 14, color, weight: 700, anchor: "end" }),
        text(16, 94, labels.note, { size: 12, color: COLORS.textMuted }),
      ),
    );
  };

  const parts = [
    { label: calculator.netSalary, value: b.netSalary, color: COLORS.net },
    { label: calculator.opv, value: b.opv, color: COLORS.pension },
    { label: calculator.vosms, value: b.vosms, color: COLORS.health },
    { label: calculator.ipn, value: b.ipn, color: COLORS.incomeTax },
  ];
  const segments = barSegments(parts.map((part) => part.value), BAR_WIDTH);

  const distribution = group(
    35,
    345,
    text(0, 18, calculator.distributionTitle, { size: 12, color: COLORS.text, weight: 700 }),
    text(BAR_WIDTH, 18, `${money(b.grossSalary)} ${og.perMonth} · ${money(b.grossSalary * 12)} ${og.perYear}`, { size: 12, color: COLORS.textSecondary, weight: 700, anchor: "end" }),
    ...segments.map(({ x, width }, i) =>
      width > 0 ? `<rect x="${x}" y="28" width="${width}" height="10" rx="3" fill="${parts[i].color}"/>` : "",
    ),
    ...parts.map(({ label, value, color }, i) =>
      group(
        i * 241,
        52,
        box(0, 0, 226, 42, 6, COLORS.inset),
        `<circle cx="18" cy="21" r="4" fill="${color}"/>`,
        text(30, 18, label, { size: 11, color: COLORS.text, weight: 700 }),
        text(30, 34, shortYearly(value), { size: 11, color: COLORS.textSecondary }),
        text(214, 26, percent(value), { size: 12, color: COLORS.text, weight: 700, anchor: "end" }),
      ),
    ),
  );

  const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg" font-family="Roboto">
    <rect width="1200" height="630" fill="${COLORS.page}"/>
    ${titleBar}
    ${group(
      90,
      108,
      box(0, 0, 1020, 485, 12, COLORS.surface),
      inputBar,
      salaryCard(35, b.netSalary, COLORS.net, { monthly: calculator.monthlyNet, yearly: calculator.yearlyNet, note: og.yearlyNetDesc }),
      salaryCard(525, b.grossSalary, COLORS.text, { monthly: calculator.monthlyGross, yearly: calculator.yearlyGross, note: og.yearlyGrossDesc }),
      distribution,
    )}
  </svg>`;

  const png = new Resvg(svg, {
    font: { loadSystemFonts: false, fontFiles: FONT_FILES, defaultFontFamily: "Roboto" },
  })
    .render()
    .asPng();

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      // Image URLs carry the tax year; a day keeps the exchange rates fresh
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
};
