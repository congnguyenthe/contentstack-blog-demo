import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ContentStack Demo",
  description: "A demo site powered by ContentStack CMS",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${geist.className} bg-white text-gray-900 antialiased`}>
        <header className="border-b border-gray-200">
          <nav className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold tracking-tight">
              CS Demo
            </Link>
            <div className="flex gap-6 text-sm font-medium text-gray-600">
              <Link href="/" className="hover:text-gray-900 transition-colors">
                Home
              </Link>
              <Link href="/blog" className="hover:text-gray-900 transition-colors">
                Blog
              </Link>
            </div>
          </nav>
        </header>
        <main className="max-w-4xl mx-auto px-4 py-12">{children}</main>
        <footer className="border-t border-gray-200 mt-20">
          <div className="max-w-4xl mx-auto px-4 h-16 flex items-center text-sm text-gray-400">
            Powered by{" "}
            <span className="ml-1 font-medium text-gray-600">ContentStack</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
