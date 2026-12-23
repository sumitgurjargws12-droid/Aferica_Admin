"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  API_CONFIG,
  countriesService,
  httpClient,
  providersService,
} from "../services";
import { useToast } from "./useToast";
import { ToastContainer } from "../components/ui/ToastContainer";

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [countries, setCountries] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiConnected, setApiConnected] = useState(false);

  const { toasts, pushToast, dismissToast } = useToast();

  const refreshCatalog = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [countriesRes, providersRes] = await Promise.all([
        countriesService.list(),
        providersService.list(),
      ]);
      setCountries(countriesRes.items);
      setProviders(providersRes.items);
      setError(null);
      setApiConnected(true);
    } catch (err) {
      setError(err?.message || "Failed to load catalog data.");
      setApiConnected(false);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([countriesService.list(), providersService.list()])
      .then(([countriesRes, providersRes]) => {
        if (!active) return;
        setCountries(countriesRes.items);
        setProviders(providersRes.items);
        setError(null);
        setApiConnected(true);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Failed to load catalog data.");
        setApiConnected(false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const checkConnection = async () => {
      try {
        const health = await httpClient.get(API_CONFIG.endpoints.health);
        if (active) {
          setApiConnected(
            health?.status === "ok" && health?.database !== "disconnected"
          );
        }
      } catch {
        if (active) setApiConnected(false);
      }
    };

    const intervalId = setInterval(checkConnection, 10000);
    const handleOnline = () => checkConnection();
    const handleOffline = () => {
      if (active) setApiConnected(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("focus", handleOnline);

    return () => {
      active = false;
      clearInterval(intervalId);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("focus", handleOnline);
    };
  }, []);

  const stats = useMemo(() => {
    const totalCountries = countries.length;
    const totalProviders = providers.length;
    const totalGames = providers.reduce((sum, p) => sum + (p.gameCount || 0), 0);
    const activeStudios = providers.filter((p) => (p.gameCount || 0) > 0).length;
    return {
      totalCountries,
      totalProviders,
      totalGames,
      activeStudios,
    };
  }, [countries, providers]);

  const addCountry = useCallback(
    async (payload) => {
      const created = await countriesService.create(payload);
      await refreshCatalog({ silent: true });
      pushToast({
        title: "Country added",
        description: `${created.name} (${created.code}) · ID: ${created.countryId}`,
        variant: "success",
      });
      return created;
    },
    [refreshCatalog, pushToast]
  );

  const bulkAddCountries = useCallback(
    async (countriesList) => {
      const res = await countriesService.bulkCreate(countriesList);
      await refreshCatalog({ silent: true });
      pushToast({
        title: "Bulk countries imported",
        description: `${res.meta?.insertedCount || 0} added, ${res.meta?.skippedCount || 0} skipped.`,
        variant: "success",
      });
      return res;
    },
    [refreshCatalog, pushToast]
  );

  const editCountry = useCallback(
    async (idOrSlug, payload) => {
      const updated = await countriesService.update(idOrSlug, payload);
      await refreshCatalog({ silent: true });
      pushToast({
        title: "Country updated",
        description: `${updated.name} (${updated.code}) saved.`,
        variant: "success",
      });
      return updated;
    },
    [refreshCatalog, pushToast]
  );

  const removeCountry = useCallback(
    async (idOrSlug, { name, cascade = false } = {}) => {
      await countriesService.remove(idOrSlug, { cascade });
      await refreshCatalog({ silent: true });
      pushToast({
        title: "Country deleted",
        description: cascade
          ? `${name || idOrSlug} and its linked providers/games were removed.`
          : `${name || idOrSlug} was removed.`,
        variant: "info",
      });
    },
    [refreshCatalog, pushToast]
  );

  const addProvider = useCallback(
    async (payload) => {
      const created = await providersService.create(payload);
      await refreshCatalog({ silent: true });
      pushToast({
        title: "Provider added",
        description: `${created.name} · ID: ${created.providerId} (Country: ${created.countryId})`,
        variant: "success",
      });
      return created;
    },
    [refreshCatalog, pushToast]
  );

  const bulkAddProviders = useCallback(
    async ({ countryId, countryIds, providers: providersList }) => {
      const res = await providersService.bulkCreate({
        countryId,
        countryIds,
        providers: providersList,
      });
      await refreshCatalog({ silent: true });
      const targetLabel =
        res.meta?.countryName ||
        (Array.isArray(countryIds) && countryIds.length > 1
          ? `${countryIds.length} countries`
          : countryId);
      pushToast({
        title: "Bulk providers imported",
        description: `${res.meta?.insertedCount || 0} added to ${targetLabel} with auto Provider IDs.`,
        variant: "success",
      });
      return res;
    },
    [refreshCatalog, pushToast]
  );

  const editProvider = useCallback(
    async (idOrSlug, payload) => {
      const updated = await providersService.update(idOrSlug, payload);
      await refreshCatalog({ silent: true });
      pushToast({
        title: "Provider updated",
        description: `${updated.name} (${updated.providerId}) saved.`,
        variant: "success",
      });
      return updated;
    },
    [refreshCatalog, pushToast]
  );

  const removeProvider = useCallback(
    async (idOrSlug, { name, cascade = false } = {}) => {
      await providersService.remove(idOrSlug, { cascade });
      await refreshCatalog({ silent: true });
      pushToast({
        title: "Provider deleted",
        description: cascade
          ? `${name || idOrSlug} and its games were removed.`
          : `${name || idOrSlug} was removed.`,
        variant: "info",
      });
    },
    [refreshCatalog, pushToast]
  );

  const bulkRemoveProviders = useCallback(
    async (providerIds, { cascade = false } = {}) => {
      const res = await providersService.bulkRemove(providerIds, { cascade });
      await refreshCatalog({ silent: true });
      pushToast({
        title: "Providers deleted",
        description: `${res.deletedProviders || 0} provider(s)${
          res.deletedGames ? ` and ${res.deletedGames} game(s)` : ""
        } removed.`,
        variant: "info",
      });
      return res;
    },
    [refreshCatalog, pushToast]
  );

  const value = useMemo(
    () => ({
      countries,
      providers,
      stats,
      loading,
      error,
      apiConnected,
      refreshCatalog,
      addCountry,
      bulkAddCountries,
      editCountry,
      removeCountry,
      addProvider,
      bulkAddProviders,
      editProvider,
      removeProvider,
      bulkRemoveProviders,
      pushToast,
    }),
    [
      countries,
      providers,
      stats,
      loading,
      error,
      apiConnected,
      refreshCatalog,
      addCountry,
      bulkAddCountries,
      editCountry,
      removeCountry,
      addProvider,
      bulkAddProviders,
      editProvider,
      removeProvider,
      bulkRemoveProviders,
      pushToast,
    ]
  );

  return (
    <CatalogContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error("useCatalog must be used within a CatalogProvider.");
  }
  return ctx;
}
