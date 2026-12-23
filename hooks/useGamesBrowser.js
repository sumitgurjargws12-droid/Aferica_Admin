"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_GAMES_PAGE_SIZE } from "../config/api.config";
import { gamesService } from "../services";
import { useCatalog } from "./useCatalogContext";

export function useGamesBrowser(initialProvider = "all", initialCountry = "all") {
  const { refreshCatalog, pushToast } = useCatalog();
  const [countryId, setCountryId] = useState(initialCountry);
  const [provider, setProvider] = useState(initialProvider);
  const [query, setQuery] = useState("");
  const [device, setDevice] = useState("all"); // "all" | "mobile" | "desktop"
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [gamesPage, setGamesPage] = useState({
    items: [],
    total: 0,
    page: 1,
    limit: DEFAULT_GAMES_PAGE_SIZE,
    totalPages: 1,
  });

  const loadGames = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const res = await gamesService.list({
          countryId: countryId !== "all" ? countryId : undefined,
          provider: provider !== "all" ? provider : undefined,
          q: query.trim() || undefined,
          mobile: device === "mobile" ? true : undefined,
          desktop: device === "desktop" ? true : undefined,
          page,
          limit: DEFAULT_GAMES_PAGE_SIZE,
        });
        setGamesPage(res);
        setError(null);
      } catch (err) {
        setError(err?.message || "Failed to load games.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [countryId, provider, query, device, page]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadGames();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadGames]);

  const handleCountryChange = useCallback((nextCountryId) => {
    setCountryId(nextCountryId);
    setProvider("all");
    setPage(1);
  }, []);

  const handleProviderChange = useCallback((nextProvider) => {
    setProvider(nextProvider);
    setPage(1);
  }, []);

  const handleQueryChange = useCallback((nextQuery) => {
    setQuery(nextQuery);
    setPage(1);
  }, []);

  const handleDeviceChange = useCallback((nextDevice) => {
    setDevice(nextDevice);
    setPage(1);
  }, []);

  const addGame = useCallback(
    async (payload) => {
      const created = await gamesService.create(payload);
      await Promise.all([loadGames({ silent: true }), refreshCatalog({ silent: true })]);
      pushToast({
        title: "Game added",
        description: `${created.name} · Game ID: ${created.gameId} (Country: ${created.countryId}, Provider: ${created.providerId})`,
        variant: "success",
      });
      return created;
    },
    [loadGames, refreshCatalog, pushToast]
  );

  const bulkAddGames = useCallback(
    async ({ countryId: targetCountryId, countryIds, providerId, games }) => {
      const res = await gamesService.bulkCreate({
        countryId: targetCountryId,
        countryIds,
        providerId,
        games,
      });
      await Promise.all([loadGames({ silent: true }), refreshCatalog({ silent: true })]);
      const targetLabel =
        res.meta?.countryName ||
        (Array.isArray(countryIds) && countryIds.length > 1
          ? `${countryIds.length} countries`
          : targetCountryId);
      pushToast({
        title: "Bulk games imported",
        description: `${res.meta?.insertedCount || 0} games added across ${targetLabel}.`,
        variant: "success",
      });
      return res;
    },
    [loadGames, refreshCatalog, pushToast]
  );

  const editGame = useCallback(
    async (id, payload) => {
      const updated = await gamesService.update(id, payload);
      await Promise.all([loadGames({ silent: true }), refreshCatalog({ silent: true })]);
      pushToast({
        title: "Game updated",
        description: `${updated.name} (#${updated.gameId}) saved.`,
        variant: "success",
      });
      return updated;
    },
    [loadGames, refreshCatalog, pushToast]
  );

  const removeGame = useCallback(
    async (id, name) => {
      await gamesService.remove(id);
      await Promise.all([loadGames({ silent: true }), refreshCatalog({ silent: true })]);
      pushToast({
        title: "Game deleted",
        description: `${name || id} was removed from the catalog.`,
        variant: "info",
      });
    },
    [loadGames, refreshCatalog, pushToast]
  );

  const bulkRemoveGames = useCallback(
    async (ids) => {
      const res = await gamesService.bulkRemove(ids);
      await Promise.all([loadGames({ silent: true }), refreshCatalog({ silent: true })]);
      pushToast({
        title: "Games deleted",
        description: `${res.deletedCount || 0} game(s) removed from the catalog.`,
        variant: "info",
      });
      return res;
    },
    [loadGames, refreshCatalog, pushToast]
  );

  return {
    countryId,
    setCountryId: handleCountryChange,
    provider,
    setProvider: handleProviderChange,
    query,
    setQuery: handleQueryChange,
    device,
    setDevice: handleDeviceChange,
    page,
    setPage,
    loading,
    error,
    gamesPage,
    reload: loadGames,
    addGame,
    bulkAddGames,
    editGame,
    removeGame,
    bulkRemoveGames,
  };
}
