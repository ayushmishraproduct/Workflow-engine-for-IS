import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { AmbientBackground } from "@/components/layout/ambient-background";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import "./globals.css";

// Plus Jakarta Sans: warmer and more distinctive than the default UI stack
// for everyday text, while staying highly legible in dense forms/tables.
const bodyFont = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

// Space Grotesk: a geometric display face reserved for headings/titles, so
// the product has a distinct, memorable typographic voice at a glance.
const headingFont = Space_Grotesk({
  variable: "--font-heading-face",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const monoFont = JetBrains_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Nudge Console — Voice + WhatsApp Campaign Orchestration",
  description:
    "Configure prompt blocks, node-graph workflows, and WhatsApp templates for the automated voice bot and WhatsApp nudge platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${headingFont.variable} ${monoFont.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full bg-background">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AmbientBackground />
          <SidebarNav />
          <main className="min-w-0 flex-1">{children}</main>
          <ThemeToggle />
        </ThemeProvider>
      </body>
    </html>
  );
}
