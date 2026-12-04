import type { Metadata } from 'next';
import { ThemeProvider } from '@/context/theme';
import { THEME_STORAGE_KEY } from '@/lib/theme-config';
import '@/css/globals.css';

export const metadata: Metadata = {
  title: 'Veterinaria Farfán',
  description: 'Sistema de gestión clínica',
};

// Aplica el tema guardado antes del primer pintado para evitar parpadeo.
const themeScript = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}')||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.add(d?'dark':'light')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es" className="style-lyra" data-sidebar-type="true" data-card-shadow="false" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
