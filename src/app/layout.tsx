import type { Metadata } from 'next';
import './globals.css';
import { FirebaseClientProvider } from '@/firebase';
import { Toaster } from '@/components/ui/toaster';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'WonderTales AI - Whimsical Kids Story Generator',
  description: 'Create magical adventures with AI!',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@300..700&family=Nunito:ital,wght@0,200..1000;1,200..1000&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{
          __html: `
            (function() {
              try {
                const settings = JSON.parse(localStorage.getItem('wondertales_settings') || '{}');
                const theme = settings.appTheme || 'light';
                const accentHex = settings.accentColor || '#7C3AED';
                
                const ACCENT_MAP = {
                  '#7C3AED': '260 100% 81%',
                  '#0891B2': '191 91% 36%',
                  '#059669': '160 93% 30%',
                  '#EA580C': '20 90% 48%',
                  '#DC2626': '0 72% 50%',
                  '#EC4899': '330 81% 60%',
                  '#D97706': '33 94% 43%',
                  '#374151': '217 19% 27%'
                };

                const hsl = ACCENT_MAP[accentHex] || ACCENT_MAP['#7C3AED'];
                const root = document.documentElement;
                
                if (theme === 'dark') root.classList.add('theme-dark');
                if (theme === 'warm') root.classList.add('theme-warm');
                
                root.style.setProperty('--primary', hsl);
                root.style.setProperty('--accent', hsl);
                root.style.setProperty('--ring', hsl);
              } catch (e) {}
            })();
          `
        }} />
      </head>
      <body className="font-body antialiased selection:bg-primary/30 selection:text-primary-foreground">
        <FirebaseClientProvider>
          {children}
          <Toaster />
        </FirebaseClientProvider>
        <Script 
          src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js" 
          strategy="lazyOnload"
        />
        <Script 
          src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"
          strategy="lazyOnload"
        />
        <Script 
          src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
