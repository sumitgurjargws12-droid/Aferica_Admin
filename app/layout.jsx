import { DM_Sans, Manrope } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../hooks/useAuthContext";
import { AdminAuthGate } from "../components/auth/AdminAuthGate";
import { CatalogProvider } from "../hooks/useCatalogContext";
import { LanguageProvider } from "../hooks/useLanguageContext";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

export const metadata = {
  title: "Africa's Bet · Deshboad",
  description:
    "Admin dashboard for managing Africa's Bet countries, game providers, and games catalog.",
  icons: {
    icon: [
      {
        url: "/favicon-dark.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/favicon-light.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: light)",
      },
      { url: "/favicon.ico" },
    ],
    shortcut: "/favicon.ico",
    apple: "/favicon-dark.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${manrope.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                var key = "africas-bet-deshboad-theme";
                var stored = localStorage.getItem(key);
                var theme = stored === "dark" || stored === "light"
                  ? stored
                  : window.matchMedia("(prefers-color-scheme: dark)").matches
                    ? "dark"
                    : "light";
                document.documentElement.dataset.theme = theme;
                var langKey = "africas-bet-deshboad-lang";
                var storedLang = localStorage.getItem(langKey);
                var lang = storedLang === "fr" ? "fr" : "en";
                document.documentElement.dataset.lang = lang;
                document.documentElement.lang = lang;
                var href = theme === "dark" ? "/favicon-dark.svg" : "/favicon-light.svg";
                var links = document.querySelectorAll('link[rel="icon"][type="image/svg+xml"]');
                for (var i = 0; i < links.length; i++) {
                  links[i].setAttribute("href", href);
                }
                if (document.head) {
                  var active = document.getElementById("ab-theme-favicon");
                  if (!active) {
                    active = document.createElement("link");
                    active.id = "ab-theme-favicon";
                    active.rel = "icon";
                    active.type = "image/svg+xml";
                    document.head.appendChild(active);
                  }
                  active.setAttribute("href", href);
                }
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full font-sans">
        <LanguageProvider>
          <AuthProvider>
            <AdminAuthGate>
              <CatalogProvider>{children}</CatalogProvider>
            </AdminAuthGate>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
