import fs from "fs";

const parseCsv = (text) => {
  const rows = text.split(/\r?\n/).filter(Boolean).map((line) => line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, "")));
  const headers = rows.shift() || [];
  return rows.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ""])));
};

export const dataAnalysisAgent = async (state) => {
  try {
    if (!state.file || !["text/csv", "application/csv", "application/vnd.ms-excel"].includes(state.file.mimetype) && !state.file.originalname.toLowerCase().endsWith(".csv")) {
      return { ...state, response: "Please upload a CSV file for analysis. Excel support requires the spreadsheet parser dependency to be configured.", dataAnalysis: null };
    }
    const rows = parseCsv(fs.readFileSync(state.file.path, "utf8"));
    const columns = Object.keys(rows[0] || {});
    const numericColumns = columns.filter((column) => rows.some((row) => Number.isFinite(Number(row[column]))));
    const summary = numericColumns.map((column) => {
      const values = rows.map((row) => Number(row[column])).filter(Number.isFinite);
      const total = values.reduce((sum, value) => sum + value, 0);
      return `- **${column}**: count ${values.length}, min ${Math.min(...values)}, max ${Math.max(...values)}, average ${(total / values.length).toFixed(2)}`;
    }).join("\n");
    const labelColumn = columns.find((column) => !numericColumns.includes(column)) || columns[0];
    const valueColumn = numericColumns[0];
    const chart = valueColumn ? { type: "bar", data: rows.slice(0, 30).map((row) => ({ label: row[labelColumn], value: Number(row[valueColumn]) })), label: labelColumn, value: valueColumn } : null;
    return { ...state, response: `## Data summary\n\nRows analyzed: **${rows.length}**\n\n${summary || "No numeric columns were found."}`, dataAnalysis: chart };
  } finally {
    if (state.file?.path && fs.existsSync(state.file.path)) fs.unlinkSync(state.file.path);
  }
};
