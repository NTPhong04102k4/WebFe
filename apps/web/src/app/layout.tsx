import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { WebProviders } from "@/components/providers/WebProviders";

export const metadata: Metadata = {
  title: {
    default: "SoldCars — Hệ thống mua bán xe hơi & dịch vụ",
    template: "%s | SoldCars",
  },
  description:
    "Mua bán xe hơi uy tín, phụ kiện chính hãng và đặt lịch xưởng dịch vụ chuyên nghiệp tại SoldCars.",
  icons: {
    icon: "/logo.png",
  },
};

const THEME_INIT_SCRIPT = `(function () {
  try {
    var saved = JSON.parse(localStorage.getItem('soldcars-ui-preferences'));
    var theme = saved && saved.state && saved.state.theme ? saved.state.theme : 'system';
    var isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.resolvedTheme = isDark ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', isDark);
  } catch (error) {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.dataset.theme = 'system';
      document.documentElement.dataset.resolvedTheme = 'dark';
      document.documentElement.classList.add('dark');
    }
  }
})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <WebProviders>{children}</WebProviders>
      </body>
    </html>
  );
}
