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
  "game",
  "gamename",
  "gameid",
  "id",
  "title",
  "sno",
  "srno",
  "no",
  "link",
  "links",
  "url",
  "urls",
  "gamelink",
  "gameurl",
  "playlink",
  "playurl",
  "website",
  "region",
  "code",
  "flag",
  "flagurl",
]);

const LINK_HEADER_KEYS = [
  "link",
  "links",
  "url",
  "urls",
  "gamelink",
  "gameurl",
  "playlink",
  "playurl",
  "demolink",
  "demourl",
  "launchlink",
  "launchurl",
  "href",
  "website",
  "weblink",
  "redirectlink",
  "redirecturl",
  "openlink",
  "targetlink",
  "targeturl",
  "pagelink",
  "pageurl",
  "siteurl",
  "providerlink",
  "providerurl",
  "countrylink",
  "countryurl",
  "actionurl",
  "actionlink",
];

const FLAG_HEADER_KEYS = [
  "flagurl",
  "flag",
  "flaglink",
  "flagimage",
  "image",
  "imageurl",
  "icon",
];

function normalizeDetectedLink(raw, { allowRelative = false } = {}) {
  if (raw === undefined || raw === null) return undefined;
  const trimmed = String(raw).trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\/[^\s<>"']+$/i.test(trimmed)) return trimmed;
  if (/^www\.[^\s<>"']+\.[^\s<>"']+$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  if (allowRelative && /^\/[^\s<>"']*$/.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

function extractInlineUrl(text) {
  const str = String(text || "");
  const match = str.match(/\b((?:https?:\/\/|www\.)[^\s,;|\t<>"']+)/i);
  if (!match) return null;
  const raw = match[1].replace(/[),.;]+$/, "");
  const normalized = /^www\./i.test(raw) ? `https://${raw}` : raw;
  return { raw: match[1], url: normalized };
}

function pickHeaderValue(obj, keys) {
  for (const key of keys) {
    if (obj[key] !== undefined && String(obj[key]).trim() !== "") {
      return String(obj[key]).trim();
    }
  }
  return "";
}

function resolveRowLink(obj, cells, cellLinks = []) {
  // 1. Explicit link/url column header
  const headerRaw = pickHeaderValue(obj, LINK_HEADER_KEYS);
  const explicit = normalizeDetectedLink(headerRaw, { allowRelative: true });
  if (explicit) return explicit;

  // 2. Embedded cell hyperlink (e.g. Excel cell.l.Target or HTML <a href>)
  for (const href of cellLinks) {
    const clean = normalizeDetectedLink(href, { allowRelative: true });
    if (clean) return clean;
  }

  // 3. Any column containing a URL (http://, https://, www.)
  for (const cell of cells) {
    const inline = extractInlineUrl(cell);
    if (inline) return inline.url;
  }

  return undefined;
}

function mapMatrixToEntities(headers, dataRows, entityType, rowLinks = []) {
  const results = [];

  for (let rIdx = 0; rIdx < dataRows.length; rIdx++) {
    const cells = dataRows[rIdx];
    const cellLinks = rowLinks[rIdx] || [];
    if (!cells || cells.every((c) => String(c ?? "").trim() === "")) continue;

    const obj = {};
    headers.forEach((h, idx) => {
      if (!h) return;
      obj[h] = cells[idx] !== undefined ? String(cells[idx]).trim() : "";
    });

    const detectedLink = resolveRowLink(obj, cells, cellLinks);

    if (entityType === "countries") {
      const name = obj.name || obj.country || obj.countryname || cells[0]?.trim();
      if (!name) continue;
      const flagRaw = pickHeaderValue(obj, FLAG_HEADER_KEYS);
      const flagUrl =
        normalizeDetectedLink(flagRaw, { allowRelative: true }) || undefined;
      results.push({
        name: String(name).trim(),
        region: obj.region || undefined,
        currency: obj.currency || undefined,
        languages: obj.languages || obj.language || undefined,
        summary: obj.summary || undefined,
        flagUrl,
        link: detectedLink,
      });
    } else if (entityType === "providers") {
      const name = obj.name || obj.provider || obj.providername || cells[0]?.trim();
      if (!name) continue;
      results.push({
        name: String(name).trim(),
        code: obj.code || undefined,
        group: obj.group || undefined,
        link: detectedLink,
      });
    } else if (entityType === "games") {
      const name =
        obj.gamename || obj.game || obj.name || obj.title || cells[0]?.trim();
      if (!name) continue;
      const provider = obj.provider || obj.providername || obj.studio || undefined;
      const gameId = obj.gameid || obj.id || undefined;
      results.push({
        name: String(name).trim(),
        provider: provider ? String(provider).trim() : undefined,
        gameId: gameId ? String(gameId).trim() : undefined,
        mobile: parseBoolFlag(obj.mobile, true),
        desktop: parseBoolFlag(obj.desktop, true),
        link: detectedLink,
      });
    }
  }

  return results;
}

function parseSheetRows(rows, entityType, rowLinks = []) {
  if (!rows || rows.length === 0) return [];
  const firstRowHeaders = rows[0].map(normalizeHeader);
  const hasHeader = firstRowHeaders.some((h) => KNOWN_HEADERS.has(h));

  if (hasHeader) {
    return mapMatrixToEntities(
      firstRowHeaders,
      rows.slice(1),
      entityType,
      rowLinks.slice(1)
    );
  }

  return mapMatrixToEntities(
    entityType === "games"
      ? ["name", "provider", "mobile", "desktop", "gameid", "link"]
      : entityType === "providers"
        ? ["name", "code", "group", "link"]
        : ["name", "region", "currency", "link"],
    rows,
    entityType,
    rowLinks
  );
}

function readSheetRowsWithLinks(sheet) {
  if (!sheet || !sheet["!ref"]) {
    return { rows: [], rowLinks: [] };
  }
  const range = XLSX.utils.decode_range(sheet["!ref"]);
  const rows = [];
  const rowLinks = [];

  for (let r = range.s.r; r <= range.e.r; r++) {
    const row = [];
    const links = [];
    for (let c = range.s.c; c <= range.e.c; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = sheet[addr];
      const text = cell
        ? cell.w !== undefined
          ? String(cell.w)
          : cell.v !== undefined
            ? String(cell.v)
            : ""
        : "";
      row.push(text);
      const target = cell?.l?.Target ? String(cell.l.Target).trim() : "";
      if (target && !target.startsWith("#")) {
        links.push(target);
      }
    }
    rows.push(row);
    rowLinks.push(links);
  }

  return { rows, rowLinks };
}

function extractCellHref(el) {
  const anchor = el.querySelector("a[href]");
  if (!anchor) return "";
  const href = String(anchor.getAttribute("href") || "").trim();
  if (!href || href.startsWith("#") || href.toLowerCase().startsWith("javascript:")) {
    return "";
  }
  return href;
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
    const firstHeaderTokens = firstCells.map(normalizeHeader);
    const hasHeader = firstHeaderTokens.some((h) => KNOWN_HEADERS.has(h));

    if (entityType === "providers" && firstCells.length === 1 && !hasHeader) {
      const items = rows
        .map((tr) => {
          const td = tr.querySelector("th, td");
          const name = td?.textContent?.trim() || "";
          if (!name) return null;
          const link = td ? extractCellHref(td) : "";
          return link ? { name, link } : { name };
        })
        .filter(Boolean);
      allItems.push(...items);
      continue;
    }

    const extractRow = (tr) => {
      const cellEls = [...tr.querySelectorAll("th, td")];
      return {
        values: cellEls.map((el) => el.textContent.trim()),
        links: cellEls.map(extractCellHref).filter(Boolean),
      };
    };

    if (hasHeader) {
      const dataExtracted = rows.slice(1).map(extractRow);
      allItems.push(
        ...mapMatrixToEntities(
          firstHeaderTokens,
          dataExtracted.map((d) => d.values),
          entityType,
          dataExtracted.map((d) => d.links)
        )
      );
    } else {
      const dataExtracted = rows.map(extractRow);
      allItems.push(
        ...parseSheetRows(
          dataExtracted.map((d) => d.values),
          entityType,
          dataExtracted.map((d) => d.links)
        )
      );
    }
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
      .map((item) => {
        if (typeof item === "string") return { name: item };
        if (!item || typeof item !== "object") return null;
        const link = normalizeDetectedLink(
          item.link || item.url || item.gameUrl || item.gameLink || item.website,
          { allowRelative: true }
        );
        const flagUrl = normalizeDetectedLink(item.flagUrl || item.flag, {
          allowRelative: true,
        });
        return {
          ...item,
          ...(link ? { link } : {}),
          ...(flagUrl ? { flagUrl } : {}),
        };
      })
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
  const firstHeaderTokens = firstParts.map(normalizeHeader);
  const looksLikeHeader = firstHeaderTokens.some((h) => KNOWN_HEADERS.has(h));

  if (looksLikeHeader && lines.length > 1) {
    const dataRows = lines.slice(1).map(splitLineColumns);
    return mapMatrixToEntities(firstHeaderTokens, dataRows, entityType);
  }

  return lines
    .map((raw) => {
      const cleaned = cleanLineItem(raw);
      if (!cleaned) return null;

      // Extract any inline URL from the line before splitting remaining fields
      const inline = extractInlineUrl(cleaned);
      const lineWithoutUrl = inline
        ? cleaned
            .replace(inline.raw, "")
            .replace(/[,\t|]\s*$/, "")
            .trim()
        : cleaned;
      const detectedUrl = inline?.url;

      const parts = splitLineColumns(lineWithoutUrl).filter(Boolean);
      if (parts.length === 0) return null;

      if (entityType === "countries") {
        return {
          name: parts[0],
          region: parts[1] || undefined,
          currency: parts[2] || undefined,
          link: detectedUrl,
        };
      }
      if (entityType === "providers") {
        return {
          name: parts[0],
          code: parts[1] || undefined,
          link: detectedUrl,
        };
      }
      if (parts.length >= 4) {
        return {
          name: parts[0],
          provider: parts[1] || undefined,
          mobile: parseBoolFlag(parts[2], true),
          desktop: parseBoolFlag(parts[3], true),
          gameId: parts[4] || undefined,
          link: detectedUrl || parts[5] || undefined,
        };
      }
      return {
        name: parts[0],
        gameId: parts[1] || undefined,
        link: detectedUrl || parts[2] || undefined,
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
 * Enforces max 15 MB limit and preserves links/hyperlinks from any sheet.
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
      const { rows, rowLinks } = readSheetRowsWithLinks(wb.Sheets[sheetName]);
      items.push(...parseSheetRows(rows, entityType, rowLinks));
    }
    return items;
  }

  // Excel (.xlsx / .xls) — reads all sheets + cell hyperlinks
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const items = [];
  for (const sheetName of wb.SheetNames) {
    const { rows, rowLinks } = readSheetRowsWithLinks(wb.Sheets[sheetName]);
    items.push(...parseSheetRows(rows, entityType, rowLinks));
  }
  return items;
}
