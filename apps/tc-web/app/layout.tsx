import type { Metadata } from "next";
import {
  Lato,
  Merriweather,
  Roboto,
  Roboto_Condensed,
  Roboto_Slab,
} from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { cn } from "@todayscarolinian/ui/lib/utils";
import { SITE_URL, SITE_NAME } from "@/src/lib/site";
import { PUBLICATION } from "@/src/entities/publication/infrastructure/publication.composition";
import { Toaster } from "@todayscarolinian/ui/components/sonner";

const roboto = Roboto({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-roboto",
});

const robotoCondensed = Roboto_Condensed({
  subsets: ["latin"],
  variable: "--font-roboto-condensed",
});

const robotoSlab = Roboto_Slab({
  subsets: ["latin"],
  variable: "--font-roboto-slab",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-merriweather",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-lato",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: PUBLICATION.bio,
  openGraph: {
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: PUBLICATION.bio,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: SITE_NAME,
    description: PUBLICATION.bio,
  },
};

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        roboto.variable,
        robotoCondensed.variable,
        robotoSlab.variable,
        merriweather.variable,
        lato.variable,
        "font-sans",
      )}
    >
      <body className="min-h-full flex flex-col">
        {children} <Toaster richColors />
        {GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_MEASUREMENT_ID}');
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
