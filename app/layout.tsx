import './globals.css';
import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Nivara — Relax. Recharge. Right at Your Doorstep.',
  description:
    'Nivara is an IoT-enabled, on-demand marketplace connecting custom-retrofitted Stress Relief Van vendors with urban professionals. Book a premium, automated stress-relief sanctuary that arrives at your gate.',
  keywords: [
    'Nivara',
    'stress relief van',
    'wellness marketplace',
    'IoT relaxation',
    'on-demand massage',
    'corporate wellness',
    'micro-sanctuary',
  ],
  openGraph: {
    title: 'Nivara — Relax. Recharge. Right at Your Doorstep.',
    description:
      'Book a premium, automated stress-relief sanctuary that pulls up right outside your gate. Private, soundproofed, and tailored to your senses.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="font-sans bg-nivara-canvas text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
