import type { Metadata } from "next";
import { Outfit, Poppins, Montserrat, Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { draftMode } from 'next/headers';
import { VisualEditing } from 'next-sanity/visual-editing';
import DraftModeBanner from '@/components/DraftModeBanner';

import { client } from "@/sanity/lib/live";
import { contactQuery, activitiesQuery, settingsQuery, cgvSlugEnQuery } from "@/sanity/lib/queries";
import WhatsAppButton from "@/components/WhatsAppButton";

import { sortActivities } from "@/utils/activity";
import { getLanguage } from "@/i18n/server";
import { openGraphFor } from "@/lib/seo";

// Only Montserrat (the font picked in Sanity settings) is preloaded; the others still load if chosen
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  preload: false,
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
  preload: false,
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  preload: false,
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  preload: false,
});

const FONT_VARIABLES: Record<string, string> = {
  outfit: "--font-outfit",
  poppins: "--font-poppins",
  montserrat: "--font-montserrat",
  playfair: "--font-playfair",
  inter: "--font-inter",
};

// Domain verification for the ChatGPT business profile
const SITE_VERIFICATION = { 'business-profile-verification': 'oQBOzIf4RhAtwDqFdf_puBBRMR2JKkr_P9aPZPUi_gc' };

export async function generateMetadata(): Promise<Metadata> {
  try {
    const [settingsData, activeLanguage] = await Promise.all([
      client.fetch(settingsQuery),
      getLanguage(),
    ]);

    return {
      metadataBase: new URL('https://www.la-montagne-guide.fr'),
      title: activeLanguage === 'en' ? settingsData?.seoTitleEn : settingsData?.seoTitle,
      description: activeLanguage === 'en' ? settingsData?.seoDescriptionEn : settingsData?.seoDescription,
      icons: {
        icon: [
          { url: '/favicon.svg', type: 'image/svg+xml' }
        ]
      },
      openGraph: await openGraphFor({}),
      other: SITE_VERIFICATION,
    };
  } catch {
    return {
      title: "La Montagne Guide",
      description: "Nicolas Draperi - Guide de Haute Montagne",
      icons: {
        icon: [
          { url: '/favicon.svg', type: 'image/svg+xml' }
        ]
      },
      other: SITE_VERIFICATION,
    };
  }
}

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/context/LanguageContext";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import ScrollToTop from "@/components/ScrollToTop";
import ImageProtection from "@/components/ImageProtection";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDraftMode = (await draftMode()).isEnabled;
  const lang = await getLanguage();

  const [contactData, activitiesData, settingsData, cgvSlugEn] = await Promise.all([
    client.fetch(contactQuery),
    client.fetch(activitiesQuery),
    client.fetch(settingsQuery),
    client.fetch<string | null>(cgvSlugEnQuery),
  ]);
  const phoneNumber = contactData?.phone;
  const whatsappNumber = settingsData?.whatsappNumber;
  const whatsappText = settingsData?.whatsappText;
  const sortedActivities = sortActivities(activitiesData, settingsData?.activitiesOrder);

  return (
    <html lang={lang} suppressHydrationWarning data-scroll-behavior="smooth" className={`${outfit.variable} ${poppins.variable} ${montserrat.variable} ${playfairDisplay.variable} ${inter.variable} antialiased scroll-smooth`}>
      <body className="bg-background text-foreground transition-colors duration-300">
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <LanguageProvider>
            {settingsData && (
              <style dangerouslySetInnerHTML={{ __html: `
                :root:not([data-theme='dark']) {
                  ${settingsData.bgColorLight ? `--background: ${settingsData.bgColorLight} !important;` : ''}
                  ${settingsData.textColorLight ? `--foreground: ${settingsData.textColorLight} !important;` : ''}
                  ${settingsData.titleColorLight ? `--title-color: ${settingsData.titleColorLight} !important;` : ''}
                }
                :root {
                  ${settingsData.accentColor ? `--accent: ${settingsData.accentColor} !important;` : ''}
                  ${settingsData.highlightColor ? `--highlight: ${settingsData.highlightColor} !important;` : ''}
                  ${settingsData.btnHoverColor ? `--btn-hover: ${settingsData.btnHoverColor} !important;` : ''}
                  ${settingsData.fontFamily && FONT_VARIABLES[settingsData.fontFamily] ? `--font-body: var(${FONT_VARIABLES[settingsData.fontFamily]}) !important;` : ''}
                  ${settingsData.fontScale ? `--font-scale: ${settingsData.fontScale} !important;` : ''}
                }
                [data-theme='dark'] {
                  ${settingsData.bgColorDark ? `--background: ${settingsData.bgColorDark} !important;` : ''}
                  ${settingsData.textColorDark ? `--foreground: ${settingsData.textColorDark} !important;` : ''}
                  ${settingsData.titleColorDark ? `--title-color: ${settingsData.titleColorDark} !important;` : ''}
                }
              ` }} />
            )}
            <AnnouncementBanner settings={settingsData} />
            <Navbar sanityActivities={sortedActivities} settingsData={settingsData} />
            {children}
            <Footer contactData={contactData} settingsData={settingsData} cgvSlugEn={cgvSlugEn} />
            <WhatsAppButton
              phoneNumber={phoneNumber}
              whatsappNumber={whatsappNumber}
              whatsappText={whatsappText}
            />
            <ScrollToTop />
            {settingsData?.protectImages && <ImageProtection />}
            {isDraftMode && (
              <>
                <VisualEditing />
                <DraftModeBanner />
              </>
            )}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
