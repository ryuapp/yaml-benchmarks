import type { run } from "mitata";
import jsYaml from "js-yaml/package.json";
import wasmYaml from "wasm-yaml/package.json";
import yaml from "yaml/package.json";

const labels = new Map<
  string,
  { name: string; version: string; mode?: string; color?: string }
>([
  [
    "wasm-yaml (reused)",
    {
      name: "wasm-yaml",
      version: wasmYaml.version,
      mode: "reused",
      color: "#654ff0",
    },
  ],
  [
    "wasm-yaml (new per parse)",
    {
      name: "wasm-yaml",
      version: wasmYaml.version,
      mode: "new per parse",
      color: "#4934be",
    },
  ],
  ["Bun.YAML", { name: "Bun.YAML", version: Bun.version }],
  ["js-yaml", { name: "js-yaml", version: jsYaml.version }],
  ["yaml", { name: "yaml", version: yaml.version }],
]);

export function renderChart(results: Awaited<ReturnType<typeof run>>) {
  const rows = results.benchmarks.map(({ alias, runs }) => {
    const label = labels.get(alias);
    const ms = (runs[0]?.stats?.avg ?? NaN) / 1e6;
    if (!label || !Number.isFinite(ms) || ms <= 0)
      throw new Error(`Invalid result for ${alias}`);
    return { ...label, ms };
  });
  if (rows.length !== labels.size)
    throw new Error("Incomplete benchmark results");
  rows.sort((a, b) => a.ms - b.ms);
  const fastest = rows[0].ms;
  const slowest = rows[rows.length - 1].ms;

  const bars = rows.map(({ name, version, mode, color, ms }, index) => {
    const width = Math.round((504 * ms) / slowest);
    const ratio = ms === fastest ? "" : `${(ms / fastest).toFixed(2)}×`;
    const inside = width >= 64;
    const detail = mode ? `${version} (${mode})` : version;
    return `  <g transform="translate(270 ${index * 40})">
    <text x="-13" y="21" text-anchor="end">${name} <tspan class="detail">${detail}</tspan></text>
    <rect width="${width}" height="30" rx="4" fill="${color ?? "#cbd3de"}"/>
    <text x="${width - 9}" y="20" text-anchor="end" font-size="14" fill="${color ? "#fff" : "#192535"}">${inside ? ratio : ""}</text>
    <text x="${width + 10}" y="21">${ms.toFixed(2)} ms${!inside && ratio ? `<tspan class="detail"> · ${ratio}</tspan>` : ""}</text>
  </g>`;
  });
  const height = rows.length * 40 - 10;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="886" height="${height}" viewBox="0 0 886 ${height}" font-family="Arial, sans-serif" font-weight="700" font-size="16" fill="#747b85">
  <style>
    .detail { font-size: 14px; font-weight: 400 }
    @media (prefers-color-scheme: light) {
      svg { fill: #242b38 }
      .detail { fill: #515e70 }
    }
    @media (prefers-color-scheme: dark) {
      svg { fill: #f4f6ff }
      .detail { fill: #ccd4e4 }
    }
  </style>
  <title>Mean YAML parse time relative to the fastest parser</title>
${bars.join("\n")}
</svg>\n`;
}
