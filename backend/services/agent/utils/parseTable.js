import fs from "fs/promises";

import * as XLSX from "xlsx";

// Reads a CSV/XLS/XLSX file into { headers, rows }. SheetJS auto-detects the
// format from the buffer, so the same code path handles all spreadsheet types.
export const parseTable = async (filePath) => {

  const buffer = await fs.readFile(filePath);

  const workbook = XLSX.read(buffer, { type: "buffer" });

  const firstSheetName = workbook.SheetNames[0];

  if (!firstSheetName) {

    return { headers: [], rows: [] };

  }

  const sheet = workbook.Sheets[firstSheetName];

  // defval keeps every column present even when a cell is empty.
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: null });

  const headers = rows.length
    ? Object.keys(rows[0])
    : [];

  return { headers, rows };
};

// Detects a spreadsheet upload by extension or common CSV/Excel MIME types.
// MIME detection alone is unreliable (CSV is often sent as text/plain or
// application/vnd.ms-excel), so extension is checked first.
export const isSpreadsheetFile = (file) => {

  if (!file) return false;

  const name = (file.originalname || "").toLowerCase();

  if (
    name.endsWith(".csv") ||
    name.endsWith(".xlsx") ||
    name.endsWith(".xls")
  ) {
    return true;
  }

  const type = file.mimetype || "";

  return (
    type === "text/csv" ||
    type === "application/csv" ||
    type === "application/vnd.ms-excel" ||
    type ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
};
