import type { Metadata } from 'next';
import { Inter } from 'next/font/google'; // --- CHANGE: Imported Inter from next/font
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

// --- CHANGE: Set up the font with desired weights ---
const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'QuizMastery',
  description: 'An interactive quiz application to achieve mastery.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // --- CHANGE: Applied the font class to the <html> tag ---
    <html lang="en" className={inter.variable}>
      {/* The old <head> section with <link> tags for fonts has been removed */}
      <body className="font-sans antialiased"> {/* Changed to font-sans which will now be Inter */}
        {children}
        <Toaster />
      </body>
    </html>
  );
}
