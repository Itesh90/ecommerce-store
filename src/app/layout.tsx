import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'EcomStore - Modern E-commerce Platform',
  description: 'A full-featured e-commerce platform built with Next.js',
  keywords: ['ecommerce', 'shopping', 'nextjs', 'typescript'],
  authors: [{ name: 'Your Name', url: 'https://yourwebsite.com' }],
  creator: 'Your Name',
  publisher: 'Your Company',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://yourwebsite.com',
    title: 'EcomStore - Modern E-commerce Platform',
    description: 'A full-featured e-commerce platform built with Next.js',
    siteName: 'EcomStore',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EcomStore - Modern E-commerce Platform',
    description: 'A full-featured e-commerce platform built with Next.js',
    creator: '@yourtwitter',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} font-sans antialiased bg-background text-foreground`}
      >
        <Providers>
          <div className="flex flex-col min-h-screen">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
