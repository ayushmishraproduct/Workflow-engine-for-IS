/**
 * Minimal client-side CSV utilities for Module 5's Bulk Upload preview and
 * the Analytics section's "Download Consolidated Report" export. No
 * external dependency is pulled in since the supported format (a simple
 * header row + comma-separated values, optionally quoted) is small enough
 * to parse/serialize by hand.
 */

/** Parses CSV text into a header row + data rows, honoring quoted fields. */
export function parseCsv(text: string): { headers: string[]; rows: string[][] } {
  const lines = text
    .split(/\r\n|\n|\r/)
    .filter((line) => line.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };

  const parseLine = (line: string): string[] => {
    const fields: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (inQuotes) {
        if (char === '"') {
          if (line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          current += char;
        }
      } else if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        fields.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    fields.push(current.trim());
    return fields;
  };

  const [headerLine, ...dataLines] = lines;
  return {
    headers: parseLine(headerLine),
    rows: dataLines.map(parseLine),
  };
}

/** Maps parsed CSV rows into objects keyed by a case-insensitive header match. */
export function rowsToRecords(
  headers: string[],
  rows: string[][]
): Record<string, string>[] {
  const normalizedHeaders = headers.map((h) => h.toLowerCase());
  return rows.map((row) => {
    const record: Record<string, string> = {};
    normalizedHeaders.forEach((header, i) => {
      record[header] = row[i] ?? "";
    });
    return record;
  });
}

function escapeCsvField(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Builds RFC4180-ish CSV text from a header row and data rows. */
export function buildCsvContent(
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): string {
  const lines = [headers.map(escapeCsvField).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeCsvField).join(","));
  }
  return lines.join("\n");
}

/** Triggers a browser download of the given text content as a file. */
export function downloadTextFile(filename: string, content: string, mimeType = "text/csv") {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Parses a Bulk Upload CSV (Module 5's Phone/Name/Target Stage/Assigned
 * Prompt Tag field mapping) into typed rows, tolerating header name casing
 * and rows that are missing the optional Assigned Prompt Tag column.
 */
export function parseBulkUploadCsv(text: string): {
  rows: Array<{ phone: string; name: string; targetStage: string; promptTag?: string }>;
  skipped: number;
} {
  const { headers, rows } = parseCsv(text);
  const records = rowsToRecords(headers, rows);

  const parsed = records.map((record) => ({
    phone: record["phone"] ?? "",
    name: record["name"] ?? "",
    targetStage: record["target stage"] ?? record["target stage/context"] ?? "",
    promptTag: record["assigned prompt tag"] || undefined,
  }));

  const valid = parsed.filter((row) => row.phone && row.name && row.targetStage);
  return { rows: valid, skipped: parsed.length - valid.length };
}

/** A ready-to-use sample calling list matching Module 5's field mapping. */
export const SAMPLE_BULK_UPLOAD_CSV = `Phone,Name,Target Stage,Assigned Prompt Tag
+91-9820011111,Priya Malhotra,Incomplete Application,Intro_Tag
+91-9820022222,Rohan Gupta,Credit Review,Followup_Urgent
+91-9820033333,Sneha Iyer,Lead Captured,
+91-9820044444,Arjun Nair,Consent + Fee Receipt,Final_Offer
`;
