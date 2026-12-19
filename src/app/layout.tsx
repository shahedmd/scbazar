import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SiteHeader from "@/components/website-navbar/site-header";
import SiteFooter from "@/components/website-footer/site-footer";
import { CommerceProvider } from "@/components/commerce/commerce-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SC Bazar | Smart Community Bazar",
  description: "Shop everyday essentials with SC Bazar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CommerceProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </CommerceProvider>
      </body>
    </html>
  );
}
