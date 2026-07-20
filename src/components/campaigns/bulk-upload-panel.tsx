"use client";

import { useRef, useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { parseBulkUploadCsv, SAMPLE_BULK_UPLOAD_CSV } from "@/lib/csv";
import { bulkImportLeadsAction } from "@/lib/actions/campaign.actions";
import type { BulkImportResult } from "@/types/domain";

interface ParsedRow {
  phone: string;
  name: string;
  targetStage: string;
  promptTag?: string;
}

interface BulkUploadPanelProps {
  onImported: (result: BulkImportResult) => void;
}

/**
 * Module 5: Bulk Upload Leads.
 *
 * A drag-and-drop zone for a CSV calling list (Phone, Name, Target
 * Stage/Context, Assigned Prompt Tag). Real `.csv` files dropped here are
 * genuinely parsed client-side; since full `.xlsx` parsing needs a binary
 * spreadsheet library we don't otherwise need in this codebase, that path
 * is simulated via a "Load Sample File" button that feeds in a canned CSV.
 */
export function BulkUploadPanel({ onImported }: BulkUploadPanelProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [skippedCount, setSkippedCount] = useState(0);
  const [parseError, setParseError] = useState<string | null>(null);
  const [importWarnings, setImportWarnings] = useState<string[]>([]);
  const [importedCount, setImportedCount] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  function resetPreview() {
    setFileName(null);
    setRows([]);
    setSkippedCount(0);
    setParseError(null);
    setImportWarnings([]);
    setImportedCount(null);
  }

  function loadCsvText(name: string, text: string) {
    setImportWarnings([]);
    setImportedCount(null);
    const { rows: parsedRows, skipped } = parseBulkUploadCsv(text);
    if (parsedRows.length === 0) {
      setParseError(
        "No valid rows found. Make sure the file has Phone, Name, and Target Stage columns."
      );
      setRows([]);
      setSkippedCount(0);
      setFileName(name);
      return;
    }
    setParseError(null);
    setFileName(name);
    setRows(parsedRows);
    setSkippedCount(skipped);
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setFileName(file.name);
      setRows([]);
      setSkippedCount(0);
      setParseError(
        "This demo only parses .csv files directly. Click \"Load Sample File\" below to simulate an .xlsx upload."
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => loadCsvText(file.name, String(reader.result ?? ""));
    reader.onerror = () => setParseError("Could not read that file.");
    reader.readAsText(file);
  }

  function handleConfirmImport() {
    startTransition(async () => {
      const result = await bulkImportLeadsAction(rows);
      if (!result.success) {
        setParseError(result.error);
        return;
      }
      setImportWarnings(result.data.warnings);
      setImportedCount(result.data.created.length);
      onImported(result.data);
      setRows([]);
    });
  }

  return (
    <div className="flex flex-col gap-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-6 text-center transition-colors",
            isDragOver
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/40 hover:bg-muted/30"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <FileSpreadsheet className="size-6 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">
            Drag & drop a .csv file here, or click to browse
          </p>
          <p className="text-xs text-muted-foreground">
            {fileName ? `Selected: ${fileName}` : "Supports .csv and .xlsx"}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-1"
            onClick={(e) => {
              e.stopPropagation();
              loadCsvText("sample-leads.csv", SAMPLE_BULK_UPLOAD_CSV);
            }}
          >
            Load Sample File
          </Button>
        </div>

        {parseError && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>{parseError}</span>
          </div>
        )}

        {skippedCount > 0 && (
          <p className="text-xs text-muted-foreground">
            Skipped {skippedCount} row(s) missing Phone, Name, or Target Stage.
          </p>
        )}

        {rows.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase">
                    <th className="px-3 py-2">Phone</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Target Stage</th>
                    <th className="px-3 py-2">Assigned Prompt Tag</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className="border-b border-border last:border-b-0">
                      <td className="px-3 py-2 whitespace-nowrap">{row.phone}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{row.name}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{row.targetStage}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                        {row.promptTag || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" onClick={handleConfirmImport} disabled={isPending}>
                {isPending ? "Importing…" : `Confirm & Queue ${rows.length} Lead(s)`}
              </Button>
              <Button type="button" variant="ghost" onClick={resetPreview} disabled={isPending}>
                Clear
              </Button>
            </div>
          </div>
        )}

        {importedCount !== null && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>
              Imported {importedCount} lead(s) into the system.
              {importWarnings.length > 0 && (
                <>
                  {" "}
                  {importWarnings.length} warning(s):
                  <ul className="mt-1 list-inside list-disc">
                    {importWarnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </>
              )}
            </span>
          </div>
        )}
    </div>
  );
}
