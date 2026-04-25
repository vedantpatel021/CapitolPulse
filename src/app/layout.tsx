import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import FloatingChatbot from "@/components/FloatingChatbot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Capitol Pulse — Congress, Simplified",
  description:
    "A cleaner way for constituents to keep up with bills, votes, and representatives in the U.S. Congress.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="inline-block h-6 w-6 rounded-md bg-gradient-to-br from-slate-900 to-slate-600" />
              <span className="text-base font-bold tracking-tight">
                Capitol Pulse
              </span>
            </Link>
            <nav className="flex items-center gap-1 text-sm font-medium">
              <NavLink href="/bills">Bills</NavLink>
              <NavLink href="/reps">Your Reps</NavLink>
              <NavLink href="/votes">House Votes</NavLink>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
        <footer className="mt-16 border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-slate-500">
            Data from the{" "}
            <a
              href="https://api.congress.gov"
              className="underline hover:text-slate-700"
              target="_blank"
              rel="noreferrer"
            >
              Congress.gov API
            </a>
            . Built for a hackathon · not affiliated with any government body.
          </div>
        </footer>
        <FloatingChatbot />
      </body>
    </html>
  );
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="rounded-md px-3 py-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
    >
      {children}
    </Link>
  );
}
