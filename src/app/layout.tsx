import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/providers/AuthProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "WeatherSphere — Live Weather Forecasts",
    template: "%s | WeatherSphere",
  },
  description:
    "Real-time weather forecasts, hourly and weekly outlooks, atmospheric metrics, and personalised favourite cities — beautifully presented.",
  keywords: [
    "weather forecast",
    "live weather",
    "hourly forecast",
    "7-day forecast",
    "city weather",
    "temperature",
    "WeatherSphere",
  ],
  authors: [{ name: "WeatherSphere" }],
  creator: "WeatherSphere",
  applicationName: "WeatherSphere",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    locale: "en_US",
    title: "WeatherSphere — Live Weather Forecasts",
    description:
      "Real-time weather forecasts with a stunning glassmorphism UI. Search any city, save favourites, and see hourly + weekly outlooks.",
    siteName: "WeatherSphere",
  },
  twitter: {
    card: "summary_large_image",
    title: "WeatherSphere — Live Weather Forecasts",
    description:
      "Real-time weather forecasts with a stunning glassmorphism UI.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
          <AuthProvider>
            {children}
          </AuthProvider>
          <Toaster
            position="bottom-right"
            theme="dark"
            richColors
            closeButton
          />
        </body>
    </html>
  );
}
