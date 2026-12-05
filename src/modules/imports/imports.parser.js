
import XLSX from "xlsx";
import { parse } from "csv-parse/sync";

const MAX_ROWS = 10000;

const SUPPORTED_EXTENSIONS = [".csv", ".xlsx"];

/**
 * Normalize a column header.
 *
 * Example:
 * "University Student ID" -> "universityStudentId"
 */
function normalizeHeader(header) {
  return String(header)
    .trim()
    .replace(/^\uFEFF/, "")
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) =>
      char.toUpperCase(),
    )
    .replace(/^[A-Z]/, (char) => char.toLowerCase());
}

/**
 * Validate uploaded file.
 */
function validateFile(file) {
  if (!file) {
    const error = new Error("Please upload a file.");
    error.statusCode = 400;
    throw error;
  }

  const extension = file.originalname
    .slice(file.originalname.lastIndexOf("."))
    .toLowerCase();

  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    const error = new Error(
      "Unsupported file format. Please upload a CSV or XLSX file.",
    );
    error.statusCode = 400;
    throw error;
  }

  if (!file.buffer || file.buffer.length === 0) {
    const error = new Error("The uploaded file is empty.");
    error.statusCode = 400;
    throw error;
  }

  return extension;
}

/**
 * Parse CSV file.
 */
function parseCsv(buffer) {
  return parse(buffer, {
    bom: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: false,
  });
}

/**
 * Parse XLSX file.
 */
function parseExcel(buffer) {
  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: false,
  });

  const firstSheetName = workbook.SheetNames[0];

  if (!firstSheetName) {
    const error = new Error("The Excel file contains no worksheets.");
    error.statusCode = 400;
    throw error;
  }

  const worksheet = workbook.Sheets[firstSheetName];

  return XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: "",
    raw: false,
    blankrows: false,
  });
}

/**
 * Convert parsed rows into normalized objects.
 */
function normalizeRows(rawRows) {
  if (!rawRows || rawRows.length < 2) {
    const error = new Error(
      "The uploaded file must contain a header row and at least one data row.",
    );
    error.statusCode = 400;
    throw error;
  }

  const headers = rawRows[0].map(normalizeHeader);

  if (headers.some((header) => !header)) {
    const error = new Error("The file contains an empty column header.");
    error.statusCode = 400;
    throw error;
  }

  if (new Set(headers).size !== headers.length) {
    const error = new Error(
      "The file contains duplicate column headers.",
    );
    error.statusCode = 400;
    throw error;
  }

  const rows = rawRows.slice(1);

  if (rows.length > MAX_ROWS) {
    const error = new Error(
      `The file cannot contain more than ${MAX_ROWS} rows.`,
    );
    error.statusCode = 400;
    throw error;
  }

  return rows.map((row, index) => {
    const rowData = {};

    headers.forEach((header, columnIndex) => {
      const value = row[columnIndex] ?? "";

      rowData[header] =
        typeof value === "string" ? value.trim() : value;
    });

    return {
      rowNumber: index + 2,
      rowData,
    };
  });
}

/**
 * Parse an uploaded CSV or XLSX file.
 */
export function parseImportFile(file) {
  console.log("IMPORT FILE DEBUG:", {
    originalname: file?.originalname,
    mimetype: file?.mimetype,
    size: file?.size,
    extension: file?.originalname
      ?.slice(file.originalname.lastIndexOf("."))
      .toLowerCase(),
    supportedExtensions: SUPPORTED_EXTENSIONS,
  });
  const extension = validateFile(file);

  const rawRows =
    extension === ".csv"
      ? parseCsv(file.buffer)
      : parseExcel(file.buffer);

  const rows = normalizeRows(rawRows);

  return {
    fileName: file.originalname,
    fileType: extension.slice(1).toUpperCase(),
    totalRows: rows.length,
    headers: Object.keys(rows[0].rowData),
    rows,
  };
}
