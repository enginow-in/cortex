import fs from "fs/promises";

import { getModel } from "../utils/model.js";

import { parseTable } from "../utils/parseTable.js";

import { checkAgentLimit } from "../config/agentRateLimit.js";

import { deductCredits } from "../utils/deductCredits.js";

const round = (n) => Math.round(n * 100) / 100;

const toNumber = (v) => {

  if (v === null || v === undefined || v === "") return null;

  const n = Number(String(v).replace(/[$,%\s]/g, ""));

  return Number.isFinite(n) ? n : null;

};

// A column is numeric when most of its non-empty values parse as numbers.
const analyzeColumns = (headers, rows) => {

  return headers.map((header) => {

    const values = rows
      .map((r) => r[header])
      .filter((v) => v !== null && v !== undefined && v !== "");

    const numbers = values
      .map(toNumber)
      .filter((n) => n !== null);

    const isNumeric =
      values.length > 0 && numbers.length >= values.length * 0.6;

    if (isNumeric) {

      const sum = numbers.reduce((a, b) => a + b, 0);
      const mean = sum / numbers.length;
      const variance =
        numbers.reduce((a, b) => a + (b - mean) ** 2, 0) / numbers.length;

      return {
        header,
        type: "numeric",
        count: numbers.length,
        min: round(Math.min(...numbers)),
        max: round(Math.max(...numbers)),
        mean: round(mean),
        sum: round(sum),
        std: round(Math.sqrt(variance))
      };
    }

    const counts = {};
    values.forEach((v) => {
      const key = String(v);
      counts[key] = (counts[key] || 0) + 1;
    });
    const unique = Object.keys(counts);
    const top = unique
      .sort((a, b) => counts[b] - counts[a])
      .slice(0, 1)[0];

    return {
      header,
      type: "categorical",
      count: values.length,
      unique: unique.length,
      top,
      counts
    };
  });
};

// Builds a chart config deterministically from the parsed data so the chart
// never depends on the LLM producing valid JSON.
const buildChart = (columns, rows) => {

  const numeric = columns.filter((c) => c.type === "numeric");
  const categorical = columns.filter((c) => c.type === "categorical");

  // Category + measure -> mean of the measure per category (top 12 categories).
  if (categorical.length && numeric.length) {

    const cat = categorical.find((c) => c.unique > 1 && c.unique <= 50) || categorical[0];
    const measure = numeric[0];

    const groups = {};
    rows.forEach((r) => {
      const key = r[cat.header];
      const val = toNumber(r[measure.header]);
      if (key === null || key === undefined || key === "" || val === null) return;
      const k = String(key);
      (groups[k] = groups[k] || []).push(val);
    });

    const data = Object.entries(groups)
      .map(([label, vals]) => ({
        label,
        value: round(vals.reduce((a, b) => a + b, 0) / vals.length)
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 12);

    return {
      type: "bar",
      title: `Average ${measure.header} by ${cat.header}`,
      xKey: "label",
      series: [{ key: "value", label: `Avg ${measure.header}` }],
      data
    };
  }

  // Two+ numeric columns -> line over row index (first 50 rows).
  if (numeric.length >= 2) {

    const [a, b] = numeric;
    const data = rows.slice(0, 50).map((r, i) => ({
      label: String(i + 1),
      [a.header]: toNumber(r[a.header]) ?? 0,
      [b.header]: toNumber(r[b.header]) ?? 0
    }));

    return {
      type: "line",
      title: `${a.header} vs ${b.header}`,
      xKey: "label",
      series: [
        { key: a.header, label: a.header },
        { key: b.header, label: b.header }
      ],
      data
    };
  }

  // Single numeric column -> bar over first 20 rows.
  if (numeric.length === 1) {

    const a = numeric[0];
    const data = rows.slice(0, 20).map((r, i) => ({
      label: String(i + 1),
      value: toNumber(r[a.header]) ?? 0
    }));

    return {
      type: "bar",
      title: `${a.header} (first ${data.length} rows)`,
      xKey: "label",
      series: [{ key: "value", label: a.header }],
      data
    };
  }

  // All categorical -> value counts of the first category (top 12).
  if (categorical.length) {

    const cat = categorical[0];
    const data = Object.entries(cat.counts)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 12);

    return {
      type: "bar",
      title: `Count by ${cat.header}`,
      xKey: "label",
      series: [{ key: "value", label: "Count" }],
      data
    };
  }

  return null;
};

const buildStatsMarkdown = (columns) => {

  const numeric = columns.filter((c) => c.type === "numeric");
  const categorical = columns.filter((c) => c.type === "categorical");

  let md = "";

  if (numeric.length) {
    md += "\n\n**Numeric columns**\n\n";
    md += "| Column | Count | Min | Max | Mean | Std |\n";
    md += "| --- | --- | --- | --- | --- | --- |\n";
    numeric.forEach((c) => {
      md += `| ${c.header} | ${c.count} | ${c.min} | ${c.max} | ${c.mean} | ${c.std} |\n`;
    });
  }

  if (categorical.length) {
    md += "\n\n**Categorical columns**\n\n";
    md += "| Column | Non-empty | Unique | Most common |\n";
    md += "| --- | --- | --- | --- |\n";
    categorical.forEach((c) => {
      md += `| ${c.header} | ${c.count} | ${c.unique} | ${c.top ?? "-"} |\n`;
    });
  }

  return md;
};

export const dataAnalysisAgent = async (state) => {

  try {

    if (!state.file) {

      return {
        ...state,
        response:
          "📊 Please upload a CSV or Excel file to use the Data Analysis agent."
      };

    }

    await checkAgentLimit(state.userId, "data_analysis");

    await deductCredits(state.userId, "data_analysis");

    const { headers, rows } = await parseTable(state.file.path);

    if (!rows.length || !headers.length) {

      return {
        ...state,
        response:
          "📊 I couldn't read any tabular data from that file. Please check the format and try again."
      };

    }

    const columns = analyzeColumns(headers, rows);

    const chart = buildChart(columns, rows);

    const statsMarkdown = buildStatsMarkdown(columns);

    // The LLM only writes narrative insights from the computed stats — it can
    // never break the chart, which is built deterministically above.
    let insights = "";
    try {
      const llm = getModel("chat");
      const summary = await llm.invoke(`
You are CortexAI Data Analysis Agent. Given the dataset summary below, write a
short, useful analysis in Markdown (3-6 concise bullet points). Focus on notable
patterns, distributions, and outliers. Do NOT invent values that aren't present.

Rows: ${rows.length}
Columns: ${JSON.stringify(
        columns.map((c) =>
          c.type === "numeric"
            ? { header: c.header, type: c.type, min: c.min, max: c.max, mean: c.mean, std: c.std }
            : { header: c.header, type: c.type, unique: c.unique, top: c.top }
        )
      )}

${state.prompt?.trim() ? `User's question: ${state.prompt.trim()}` : ""}
`);
      insights =
        typeof summary.content === "string"
          ? summary.content
          : String(summary.content);
    } catch (err) {
      console.log("Data insights generation failed:", err.message);
    }

    let response = `## 📊 Data Analysis\n\n**${rows.length}** rows × **${headers.length}** columns.`;

    response += statsMarkdown;

    if (insights.trim()) {
      response += `\n\n### Insights\n\n${insights}`;
    }

    // The frontend detects this ```chart block and renders an interactive chart.
    if (chart) {
      response += `\n\n### Chart\n\n\`\`\`chart\n${JSON.stringify(chart)}\n\`\`\``;
    }

    return { ...state, response };

  }

  finally {

    if (state.file) {

      try {
        await fs.unlink(state.file.path);
        console.log("Deleted:", state.file.path);
      } catch (err) {
        console.log(err.message);
      }

    }

  }

};
