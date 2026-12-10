import type { Metadata } from "next";
import { Barlow_Condensed, JetBrains_Mono } from "next/font/google"
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { cn } from "@/lib/utils";


const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Formula 1 Dashboard",
  description: "A dashboard for Formula 1 data, built with Next.js and Tailwind CSS.",
};


const condensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow-condensed",
})
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
})




export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("font-sans", mono.variable)}>
      <body className={`${mono.variable} ${condensed.variable} antialiased mx-36 overflow-hidden`} >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
