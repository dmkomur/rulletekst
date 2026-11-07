import React from "react";
import "@/styles/global.css";

export const metadata = {
    description: "Filmen er slutt. Samtalen begynner.",
    title: "Filmklubben Rulletekst",
};

export default async function RootLayout(props: { children: React.ReactNode }) {
    const { children } = props;

    return (
        <html lang="no">
            <body>
                <main>{children}</main>
            </body>
        </html>
    );
}
