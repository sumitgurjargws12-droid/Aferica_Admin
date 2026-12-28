import * as XLSX from "xlsx";
import {
  countriesService,
  gamesService,
  providersService,
} from "../services";

const GAMES_EXPORT_PAGE_SIZE = 200;
const PAGE_FETCH_BATCH_SIZE = 5;

function joinCountryIds(item) {
  if (Array.isArray(item?.countryIds) && item.countryIds.length > 0) {
    return item.countryIds.join(", ");
  }
  return item?.countryId || "";
}

function buildWorksheet(rows) {
  const sheet = XLSX.utils.json_to_sheet(rows);
  if (rows.length > 0) {
    const keys = Object.keys(rows[0]);
    sheet["!cols"] = keys.map((key) => {
      const maxLen = rows.reduce((acc, row) => {
        const val = row[key] == null ? "" : String(row[key]);
        return Math.max(acc, val.length);
      }, key.length);
      return { wch: Math.min(Math.max(maxLen + 2, 12), 48) };
    });
  }
  return sheet;
}

async function fetchAllGames() {
  const firstPage = await gamesService.list({
    page: 1,
    limit: GAMES_EXPORT_PAGE_SIZE,
  });
  const totalPages = Math.max(1, Number(firstPage?.totalPages || 1));
  const collected = [...(firstPage?.items || [])];

  for (let start = 2; start <= totalPages; start += PAGE_FETCH_BATCH_SIZE) {
    const batchPages = [];
    for (
      let p = start;
      p < start + PAGE_FETCH_BATCH_SIZE && p <= totalPages;
      p += 1
    ) {
      batchPages.push(
        gamesService.list({ page: p, limit: GAMES_EXPORT_PAGE_SIZE })
      );
    }
    const results = await Promise.all(batchPages);
    for (const pageRes of results) {
      if (Array.isArray(pageRes?.items)) {
        collected.push(...pageRes.items);
      }
    }
  }

  // Deduplicate by stable record identifier in case catalog mutates mid-export.
  const seen = new Set();
  const unique = [];
  for (const game of collected) {
    const key = game?.id || game?._id || `${game?.countryId}-${game?.providerId}-${game?.gameId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(game);
  }
  return unique;
}

/**
 * Fetches all Countries, Providers, and paginated Games from the API
 * and triggers a multi-sheet .xlsx download in the browser.
 */
export async function exportAllCatalogData() {
  const [countriesRes, providersRes, games] = await Promise.all([
    countriesService.list(),
    providersService.list(),
    fetchAllGames(),
  ]);

  const countries = countriesRes?.items || [];
  const providers = providersRes?.items || [];
  const exportedAt = new Date().toISOString();

  const summaryRows = [
    { Metric: "Exported At (UTC)", Value: exportedAt },
    { Metric: "Total Countries", Value: countries.length },
    { Metric: "Total Providers", Value: providers.length },
    {
      Metric: "Studios With Games",
      Value: providers.filter((p) => (p.gameCount || 0) > 0).length,
    },
    { Metric: "Total Games", Value: games.length },
  ];

  const countryRows = countries.map((c) => ({
    "Country ID": c.countryId || "",
    Name: c.name || "",
    Code: c.code || "",
    Region: c.region || "",
    Slug: c.slug || "",
    Currency: c.currency || "",
    Languages: c.languages || "",
    "Premier League": c.premierLeague || "",
    "Flag URL": c.flagUrl || "",
    "Provider Count": c.providerCount ?? 0,
    "Game Count": c.gameCount ?? 0,
    "Created At": c.createdAt || "",
  }));

  const providerRows = providers.map((p) => ({
    "Provider ID": p.providerId || "",
    Name: p.name || "",
    Code: p.code || "",
    Group: p.group || "",
    "Primary Country ID": p.countryId || "",
    "Authorized Country IDs": joinCountryIds(p),
    Slug: p.slug || "",
    "Game Count": p.gameCount ?? 0,
    Link: p.link || "",
    Source: p.source || "",
    "Created At": p.createdAt || "",
  }));

  const gameRows = games.map((g) => ({
    "Game ID": g.gameId || "",
    "Record ID": g.id || "",
    Name: g.name || "",
    "Provider ID": g.providerId || "",
    "Provider Name": g.providerName || g.feedProvider || g.providerSlug || "",
    "Primary Country ID": g.countryId || "",
    "Authorized Country IDs": joinCountryIds(g),
    Category: g.category || "",
    Mobile: g.mobile !== false ? "Yes" : "No",
    Desktop: g.desktop !== false ? "Yes" : "No",
    Link: g.link || "",
    "Created At": g.createdAt || "",
  }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, buildWorksheet(summaryRows), "Summary");
  XLSX.utils.book_append_sheet(workbook, buildWorksheet(countryRows), "Countries");
  XLSX.utils.book_append_sheet(workbook, buildWorksheet(providerRows), "Providers");
  XLSX.utils.book_append_sheet(workbook, buildWorksheet(gameRows), "Games");

  const dateStamp = exportedAt.slice(0, 10);
  const fileName = `africas-bet-all-data-${dateStamp}.xlsx`;
  XLSX.writeFile(workbook, fileName);

  return {
    fileName,
    countriesCount: countries.length,
    providersCount: providers.length,
    gamesCount: games.length,
  };
}
