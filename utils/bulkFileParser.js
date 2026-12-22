import * as XLSX from "xlsx";
import {
  API_CONFIG,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MB,
} from "../config/api.config";
import { getAuthToken } from "../services/httpClient";

function normalizeHeader(h) {
  return String(h || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function parseBoolFlag(val, defaultVal = true) {
  if (val === undefined || val === null || val === "") return defaultVal;
  if (typeof val === "boolean") return val;
  const s = String(val).trim().toLowerCase();
  if (["si", "yes", "true", "1", "y"].includes(s)) return true;
  if (["no", "false", "0", "n"].includes(s)) return false;
  return defaultVal;
}

const KNOWN_HEADERS = new Set([
  "name",
  "country",
  "countryname",
  "provider",
  "providername",
  "gamename",
  "title",
  "sno",
  "srno",
  "no",
]);

function mapMatrixToEntities(headers, dataRows, entityType) {
  const results = [];

  for (const cells of dataRows) {
    if (!cells || cells.every((c) => String(c ?? "").trim() === "")) continue;
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cells[idx] !== undefined ? String(cells[idx]).trim() : "";
    });

    if (entityType === "countries") {
      const name = obj.name || obj.country || obj.countryname || cells[0]?.trim();
      if (!name) continue;
      results.push({
        name: String(name).trim(),
        region: obj.region || undefined,
        currency: obj.currency || undefined,
        languages: obj.languages || obj.language || undefined,
        summary: obj.summary || undefined,
      });
    } else if (entityType === "providers") {
      const name = obj.name || obj.provider || obj.providername || cells[0]?.trim();
      if (!name) continue;
      results.push({
        name: String(name).trim(),
        code: obj.code || undefined,
        group: obj.group || undefined,
      });
    } else if (entityType === "games") {
      const name = obj.gamename || obj.name || obj.title || cells[0]?.trim();
      if (!name) continue;
      const provider = obj.provider || obj.providername || obj.studio || undefined;
      const gameId = obj.gameid || obj.id || undefined;
      const link = obj.link || obj.url || obj.gamelink || undefined;
      results.push({
        name: String(name).trim(),
        provider: provider ? String(provider).trim() : undefined,
        gameId: gameId ? String(gameId).trim() : undefined,
        mobile: parseBoolFlag(obj.mobile, true),
        desktop: parseBoolFlag(obj.desktop, true),
        link: link ? String(link).trim() : undefined,
      });
    }
  }

  return results;
}

function parseSheetRows(rows, entityType) {
  if (!rows || rows.length === 0) return [];
  const firstHeader = normalizeHeader(rows[0][0]);
  const hasHeader = KNOWN_HEADERS.has(firstHeader);

  if (hasHeader) {
    return mapMatrixToEntities(
      rows[0].map(normalizeHeader),
      rows.slice(1),
      entityType
    );
  }

  return mapMatrixToEntities(
    entityType === "games"
      ? ["name", "provider", "mobile", "desktop", "gameid", "link"]
      : entityType === "providers"
        ? ["name", "code", "group"]
        : ["name", "region", "currency"],
    rows,
    entityType
  );
}

function parseHtmlTableRows(htmlText, entityType) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlText, "text/html");
  const tables = [...doc.querySelectorAll("table")];
  if (tables.length === 0) return [];

  const allItems = [];
  for (const table of tables) {
    const rows = [...table.querySelectorAll("tr")];
    if (rows.length === 0) continue;

    const firstCells = [...rows[0].querySelectorAll("th, td")].map((el) =>
      el.textContent.trim()
    );

    if (
      entityType === "providers" &&
      firstCells.length === 1 &&
      !KNOWN_HEADERS.has(normalizeHeader(firstCells[0]))
    ) {
      const items = rows
        .map((tr) => tr.querySelector("th, td")?.textContent?.trim() || "")
        .filter(Boolean)
        .map((name) => ({ name }));
      allItems.push(...items);
      continue;
    }

    const headers = firstCells.map(normalizeHeader);
    const dataRows = rows.slice(1).map((tr) =>
      [...tr.querySelectorAll("th, td")].map((el) => el.textContent.trim())
    );
    allItems.push(...mapMatrixToEntities(headers, dataRows, entityType));
  }

  return allItems;
}

function splitLineColumns(line) {
  if (/[,\t|]/.test(line)) {
    return line.split(/[,\t|]/).map((s) => s.trim());
  }
  if (/\s{2,}/.test(line)) {
    return line.split(/\s{2,}/).map((s) => s.trim());
  }
  return [line.trim()];
}

function cleanLineItem(rawLine) {
  return rawLine
    .replace(/^\d+[\.\)]\s+/, "")
    .replace(/^[-•*]\s+/, "")
    .trim();
}

/**
 * Parses pasted text or extracted PDF text.
 */
export function parseBulkText(text, entityType) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("[")) {
    const parsed = JSON.parse(trimmed);
    if (!Array.isArray(parsed)) {
      throw new Error("JSON must be an array of items.");
    }
    return parsed
      .map((item) => (typeof item === "string" ? { name: item } : item))
      .filter((item) => item && item.name);
  }

  if (trimmed.startsWith("<")) {
    return parseHtmlTableRows(trimmed, entityType);
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^page\s+\d+(\s+of\s+\d+)?$/i.test(l));

  if (lines.length === 0) return [];

  const firstParts = splitLineColumns(lines[0]);
  const firstHeader = normalizeHeader(firstParts[0]);
  const looksLikeHeader = KNOWN_HEADERS.has(firstHeader);

  if (looksLikeHeader && lines.length > 1) {
    const headers = firstParts.map(normalizeHeader);
    const dataRows = lines.slice(1).map(splitLineColumns);
    return mapMatrixToEntities(headers, dataRows, entityType);
  }

  return lines
    .map((raw) => {
      const cleaned = cleanLineItem(raw);
      if (!cleaned) return null;
      const parts = splitLineColumns(cleaned);
      if (entityType === "countries") {
        return {
          name: parts[0],
          region: parts[1] || undefined,
          currency: parts[2] || undefined,
        };
      }
      if (entityType === "providers") {
        return {
          name: parts[0],
          code: parts[1] || undefined,
        };
      }
      if (parts.length >= 4) {
        return {
          name: parts[0],
          provider: parts[1] || undefined,
          mobile: parseBoolFlag(parts[2], true),
          desktop: parseBoolFlag(parts[3], true),
          gameId: parts[4] || undefined,
          link: parts[5] || undefined,
        };
      }
      return {
        name: parts[0],
        gameId: parts[1] || undefined,
        link: parts[2] || undefined,
      };
    })
    .filter((item) => item && item.name);
}

async function extractPdfTextFromBackend(file) {
  const formData = new FormData();
  formData.append("file", file);

  const token = getAuthToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const res = await fetch(
    `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.parsePdf}`,
    {
      method: "POST",
      headers,
      body: formData,
    }
  );

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      payload?.error || `PDF parsing failed (${res.status} ${res.statusText})`
    );
  }

  return payload?.data?.text || "";
}

/**
 * Parses an uploaded File (.pdf, .xlsx, .xls, .csv, .html, .json, .txt).
 * Enforces max 15 MB limit.
 */
export async function parseBulkFile(file, entityType) {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      `File "${file.name}" exceeds the ${MAX_UPLOAD_MB} MB limit. Max ${MAX_UPLOAD_MB} MB accepted.`
    );
  }

  const lower = file.name.toLowerCase();

  if (lower.endsWith(".pdf")) {
    const pdfText = await extractPdfTextFromBackend(file);
    return parseBulkText(pdfText, entityType);
  }

  if (lower.endsWith(".html") || lower.endsWith(".htm")) {
    const text = await file.text();
    return parseHtmlTableRows(text, entityType);
  }

  if (lower.endsWith(".json") || lower.endsWith(".txt")) {
    const text = await file.text();
    return parseBulkText(text, entityType);
  }

  if (lower.endsWith(".csv")) {
    const text = await file.text();
    const wb = XLSX.read(text, { type: "string" });
    const items = [];
    for (const sheetName of wb.SheetNames) {
      const sheet = wb.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
      items.push(...parseSheetRows(rows, entityType));
    }
    return items;
  }

  // Excel (.xlsx / .xls) — reads all sheets
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const items = [];
  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
    items.push(...parseSheetRows(rows, entityType));
  }
  return items;
}
