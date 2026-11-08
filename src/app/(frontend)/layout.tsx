import type { Metadata } from 'next'
import Script from 'next/script'
import { Layout } from '@/components/Layout'
import '@/styles/global.css'

const themeInitializationScript = `
    (() => {
        try {
            const savedTheme = localStorage.getItem("theme");
            const theme = savedTheme === "light" || savedTheme === "dark"
                ? savedTheme
                : window.matchMedia("(prefers-color-scheme: dark)").matches
                    ? "dark"
                    : "light";
            document.documentElement.dataset.theme = theme;
        } catch (error) {
            console.error("Could not read the saved theme preference.", error);
            document.documentElement.dataset.theme = window.matchMedia(
                "(prefers-color-scheme: dark)",
            ).matches
                ? "dark"
                : "light";
        }
    })();
`

export const metadata: Metadata = {
  title: 'Rulletekst — studentfilmklubb',
  description: 'Se film, les anmeldelser og møt studentfilmklubben Rulletekst.',
}

export default function FrontendRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="no" suppressHydrationWarning>
      <head>
        <Script id="theme-initialization" strategy="beforeInteractive">
          {themeInitializationScript}
        </Script>
      </head>
      <body>
        <Layout>{children}</Layout>
      </body>
    </html>
  )
}
