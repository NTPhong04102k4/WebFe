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
    // Mặc định light (khớp uiStore v2). 'system' lưu từ bản cũ (version < 2) coi như light.
    var saved = JSON.parse(localStorage.getItem('soldcars-ui-preferences'));
    var theme = saved && saved.state && saved.state.theme ? saved.state.theme : 'light';
    if (theme === 'system' && !(saved && saved.version >= 2)) theme = 'light';
    var isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.resolvedTheme = isDark ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', isDark);
  } catch (error) {
    document.documentElement.dataset.theme = 'light';
    document.documentElement.dataset.resolvedTheme = 'light';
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
