"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { Check, Globe } from "lucide-react";
import { translateDeshboadString } from "../utils/frDictionary";

const LANG_STORAGE_KEY = "africas-bet-deshboad-lang";
const LANG_EVENT = "deshboad-lang-change";

const LanguageContext = createContext({
  lang: "en",
  setLang: () => {},
});

function subscribeLang(callback) {
  window.addEventListener(LANG_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(LANG_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getLangSnapshot() {
  return document.documentElement.dataset.lang === "fr" ? "fr" : "en";
}

function getServerLangSnapshot() {
  return "en";
}

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG"]);
const TRANSLATED_ATTRS = ["placeholder", "title", "aria-label"];

function shouldSkipElement(el) {
  if (!el) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  return Boolean(el.closest?.('[data-no-translate="true"]'));
}

function getTranslationMaps() {
  return {
    originalTextMap:
      window.__abDbOriginalTextMap ||
      (window.__abDbOriginalTextMap = new WeakMap()),
    lastTranslatedMap:
      window.__abDbLastTranslatedMap ||
      (window.__abDbLastTranslatedMap = new WeakMap()),
    originalAttrMap:
      window.__abDbOriginalAttrMap ||
      (window.__abDbOriginalAttrMap = new WeakMap()),
  };
}

function syncTextNodeForLang(node, lang, maps) {
  if (!node || node.nodeType !== Node.TEXT_NODE) return;
  const parent = node.parentElement;
  if (shouldSkipElement(parent)) return;

  const currentVal = node.nodeValue || "";
  if (!currentVal.trim()) return;

  const { originalTextMap, lastTranslatedMap } = maps;

  if (lang === "fr") {
    const prevOut = lastTranslatedMap.get(node);
    if (prevOut !== undefined && currentVal === prevOut) return;

    if (
      !originalTextMap.has(node) ||
      (prevOut !== undefined && currentVal !== prevOut)
    ) {
      originalTextMap.set(node, currentVal);
    }

    const sourceText = originalTextMap.get(node) || currentVal;
    const translated = translateDeshboadString(sourceText);
    if (translated && translated !== currentVal) {
      lastTranslatedMap.set(node, translated);
      node.nodeValue = translated;
    }
  } else if (originalTextMap.has(node)) {
    const orig = originalTextMap.get(node);
    if (orig !== undefined && currentVal !== orig) {
      lastTranslatedMap.delete(node);
      node.nodeValue = orig;
    }
  }
}

function syncAttrsForLang(el, lang, maps) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE || shouldSkipElement(el)) return;
  const { originalAttrMap } = maps;
  let stored = originalAttrMap.get(el);
  if (!stored) {
    stored = {};
    originalAttrMap.set(el, stored);
  }

  for (const attr of TRANSLATED_ATTRS) {
    const val = el.getAttribute(attr);
    if (!val) continue;
    if (lang === "fr") {
      if (stored[attr] === undefined) stored[attr] = val;
      const translated = translateDeshboadString(stored[attr]);
      if (translated && translated !== val) {
        el.setAttribute(attr, translated);
      }
    } else if (stored[attr] !== undefined && val !== stored[attr]) {
      el.setAttribute(attr, stored[attr]);
    }
  }
}

function walkSubtreeForLang(root, lang, maps) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    syncTextNodeForLang(root, lang, maps);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE || shouldSkipElement(root)) return;

  syncAttrsForLang(root, lang, maps);
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT
  );
  let current = walker.currentNode;
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      syncTextNodeForLang(current, lang, maps);
    } else if (current.nodeType === Node.ELEMENT_NODE) {
      syncAttrsForLang(current, lang, maps);
    }
    current = walker.nextNode();
  }
}

export function LanguageProvider({ children }) {
  const lang = useSyncExternalStore(
    subscribeLang,
    getLangSnapshot,
    getServerLangSnapshot
  );
  const [switchBanner, setSwitchBanner] = useState(null);
  const timersRef = useRef([]);
  const activeTransitionRef = useRef(null);

  const clearSwitchTimers = useCallback(() => {
    for (const id of timersRef.current) {
      clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const setLang = useCallback(
    (nextLang) => {
      const clean = nextLang === "fr" ? "fr" : "en";
      const current = getLangSnapshot();
      if (clean === current) return;

      clearSwitchTimers();

      const applyLang = () => {
        document.documentElement.dataset.lang = clean;
        document.documentElement.lang = clean;
        try {
          localStorage.setItem(LANG_STORAGE_KEY, clean);
        } catch {
          // Ignore storage errors.
        }
        window.dispatchEvent(new Event(LANG_EVENT));
      };

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

      setSwitchBanner(clean === "fr" ? "Français" : "English");

      if (reduced) {
        applyLang();
        walkSubtreeForLang(document.body, clean, getTranslationMaps());
        timersRef.current.push(setTimeout(() => setSwitchBanner(null), 900));
        return;
      }

      if (typeof document.startViewTransition === "function") {
        activeTransitionRef.current?.skipTransition?.();
        delete document.documentElement.dataset.langPhase;
        document.documentElement.dataset.langSwitching = "true";

        const vt = document.startViewTransition(() => {
          flushSync(() => {
            applyLang();
          });
          walkSubtreeForLang(document.body, clean, getTranslationMaps());
        });

        activeTransitionRef.current = vt;
        vt.finished
          .catch(() => {})
          .finally(() => {
            if (activeTransitionRef.current === vt) {
              activeTransitionRef.current = null;
              delete document.documentElement.dataset.langSwitching;
            }
          });

        timersRef.current.push(
          setTimeout(() => {
            setSwitchBanner(null);
          }, 1350)
        );
        return;
      }

      document.documentElement.dataset.langPhase = "out";
      timersRef.current.push(
        setTimeout(() => {
          applyLang();
          walkSubtreeForLang(document.body, clean, getTranslationMaps());
          requestAnimationFrame(() => {
            document.documentElement.dataset.langPhase = "in";
          });
        }, 120)
      );
      timersRef.current.push(
        setTimeout(() => {
          delete document.documentElement.dataset.langPhase;
        }, 380)
      );
      timersRef.current.push(
        setTimeout(() => {
          setSwitchBanner(null);
        }, 1350)
      );
    },
    [clearSwitchTimers]
  );

  useEffect(() => () => clearSwitchTimers(), [clearSwitchTimers]);

  useEffect(() => {
    document.documentElement.lang = lang;
    const maps = getTranslationMaps();
    walkSubtreeForLang(document.body, lang, maps);

    if (lang !== "fr") return undefined;

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "characterData") {
          syncTextNodeForLang(m.target, lang, maps);
        } else if (m.type === "childList") {
          m.addedNodes.forEach((n) => walkSubtreeForLang(n, lang, maps));
        } else if (m.type === "attributes" && m.target.nodeType === Node.ELEMENT_NODE) {
          syncAttrsForLang(m.target, lang, maps);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: TRANSLATED_ATTRS,
    });

    return () => observer.disconnect();
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
      {switchBanner && (
        <div
          data-lang-pill="true"
          data-no-translate="true"
          role="status"
          aria-live="polite"
          style={{ viewTransitionName: "ab-lang-pill" }}
          className="ab-lang-pill-enter fixed bottom-4 sm:bottom-6 left-1/2 z-[70] pointer-events-none inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full border border-[#11B2BF]/40 bg-[#071F29]/95 text-white shadow-[0_14px_38px_rgba(7,31,41,0.45)] backdrop-blur-md text-xs font-semibold whitespace-nowrap max-w-[calc(100vw-2rem)]"
        >
          <Globe className="w-3.5 h-3.5 text-[#11B2BF]" />
          <span>{switchBanner}</span>
          <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#11B2BF]/20 text-[#11B2BF]">
            <Check className="w-3 h-3" />
          </span>
        </div>
      )}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
