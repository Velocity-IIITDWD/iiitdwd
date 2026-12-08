import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import type { Metadata } from "next";
import Analytics from "./analytics";
import "./globals.css";
import KBarProvider from "./providers/kbar";
import { LanguageProvider } from "@/i18n/language-provider";
import { localeBootstrapScript } from "@/i18n/config";

export const metadata: Metadata = {
  title: {
    template: "%s | IIIT Dharwad",
    default: "IIIT Dharwad",
  },
  description: "IIIT Dharwad",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The pre-paint script may change `lang` and add a class before React
    // hydrates, so attribute differences on <html> are expected.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          // Static, build-time constant: no user input is interpolated.
          dangerouslySetInnerHTML={{ __html: localeBootstrapScript }}
        />
      </head>
      <body className="font-grotesk flex flex-col relative w-full overflow-x-hidden">
        <LanguageProvider>
          <KBarProvider>
            <Header />
            {children}
            <Footer />
          </KBarProvider>
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  );
}
