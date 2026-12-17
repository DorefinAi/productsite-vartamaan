import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://vartamaanai.com"),
  title: { default: "Vartamaan AI | Assignment-desk intake for Hindi newsrooms", template: "%s | Vartamaan AI" },
  description: "Assignment-desk intake for the Hindi newsroom.",
  applicationName: "Vartamaan AI",
  openGraph: {
    type: "website",
    siteName: "Vartamaan AI",
    locale: "en_IN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Vartamaan AI assignment-desk inbox" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
