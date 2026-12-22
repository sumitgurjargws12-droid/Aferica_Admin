import { DM_Sans, Manrope } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../hooks/useAuthContext";
import { AdminAuthGate } from "../components/auth/AdminAuthGate";
import { CatalogProvider } from "../hooks/useCatalogContext";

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
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full font-sans">
        <AuthProvider>
          <AdminAuthGate>
            <CatalogProvider>{children}</CatalogProvider>
          </AdminAuthGate>
        </AuthProvider>
      </body>
    </html>
  );
}
