import type { Metadata } from "next";
import { Layout } from "@/components/Layout";
import "@/styles/global.css";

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
`;

export const metadata: Metadata = {
    title: "Rulletekst — Studentfilmklubb",
    description:
        "Minimalistisk nettsted og filmanmeldelser for studentfilmklubben Rulletekst.",
};

export default function FrontendRootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="no" suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: themeInitializationScript,
                    }}
                />
            </head>
            <body>
                <Layout>{children}</Layout>
            </body>
        </html>
    );
}
