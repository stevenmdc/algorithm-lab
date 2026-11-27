import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Algorithm Lab · EuroMillions",
  description:
    "Explorez trois méthodes de tirage uniforme et observez la construction d’une grille EuroMillions.",
  icons: { icon: "/lab.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={mono.variable}>
      <body>{children}</body>
    </html>
  );
}
