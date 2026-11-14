import './globals.css';
import '@/lib/logo-tiles.css';
import type { Metadata } from 'next';
import { Inter, Barlow, Barlow_Condensed } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import StickyTrustBar from '@/components/layout/sticky-trust-bar';
import StickyBottomCTA from '@/components/layout/sticky-bottom-cta';
import MarketTicker from '@/components/layout/market-ticker';
import ExitIntentPopup from '@/components/home/exit-intent-popup';
import SiteChromeWrapper from '@/components/layout/site-chrome-wrapper';
import { AuthProvider } from '@/lib/auth-context';
import { BrokerAuthModal } from '@/components/auth/broker-auth-modal';
import AtlasChat from '@/components/atlas/AtlasChat';
import { SITE_NAME, SITE_URL } from '@/lib/site.mjs';
import { JsonLd } from '@/components/seo/json-ld';
import AutoBreadcrumbs from '@/components/seo/auto-breadcrumbs';
import { allGuides } from '@/content/learn';
import { siteGraph } from '@/lib/seo';

const inter = Inter({ subsets: ['latin'] });
// Atlas instrument typeface (homepage + dark review pages).
// Keep 'swap': 'optional' was tried on 4 Nov to cut font-swap layout shift, but first visits then rendered in an
// unrelated fallback face. In production next/font preloads both files, which keeps the swap shift small.
const atlasBody = Barlow({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-atlas', display: 'swap' });
const atlasDisplay = Barlow_Condensed({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-atlas-display', display: 'swap' });

// One host for every canonical and absolute URL (lib/site.mjs).

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Forex Broker Ratings 2026: Compare Forex Brokers',
  description: 'Compare top forex brokers for 2026 with ratings, licence checks, reviews and side-by-side comparisons.',
  keywords: 'forex brokers 2026, forex trading, broker ratings, forex comparison, best forex brokers, forex broker reviews',
  // No canonical here: every page would inherit it and point search engines at the home page.
  // The home page sets its own; other pages set theirs or have none.
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: SITE_NAME,
    title: 'Forex Broker Ratings 2026: Compare Forex Brokers',
    description: 'Compare top forex brokers for 2026 with ratings, licence checks, reviews and side-by-side comparisons.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Forex Broker Ratings 2026',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Forex Broker Ratings 2026: Compare Forex Brokers',
    description: 'Compare top forex brokers for 2026 with ratings, licence checks, reviews and side-by-side comparisons.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        {/* Country flags on review pages load from flagcdn.com: open the connection early. */}
        <link rel="preconnect" href="https://flagcdn.com" />
      </head>
      <body className={`${inter.className} ${atlasBody.variable} ${atlasDisplay.variable}`} style={{ backgroundColor: '#02050A' }}>
        {/* Organization + WebSite (with the /search/ SearchAction) on every page. */}
        <JsonLd data={siteGraph()} />
        <AutoBreadcrumbs extra={Object.fromEntries(allGuides().map((g) => [`/learn/${g.slug}/`, [{ name: 'Learn', path: '/learn/' }, { name: g.title, path: `/learn/${g.slug}/` }]]))} />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {/* One account state, one sign-up modal and one Atlas AI chat for every page. */}
          <AuthProvider>
          <SiteChromeWrapper
            stickyTrustBar={<StickyTrustBar />}
            stickyBottomCTA={<StickyBottomCTA />}
            marketTicker={null}
            header={<Header />}
            footer={<Footer />}
            exitIntent={<ExitIntentPopup />}
          >
            {children}
          </SiteChromeWrapper>
          <BrokerAuthModal />
          <AtlasChat />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}