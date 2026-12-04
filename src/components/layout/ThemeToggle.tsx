'use client';

import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/context/theme';

type DocumentConTransicion = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

export default function ThemeToggle() {
  const { isDark, setTheme } = useTheme();

  const toggleTheme = async () => {
    const cambiar = () => setTheme(isDark ? 'light' : 'dark');
    const doc = document as DocumentConTransicion;
    if (!doc.startViewTransition) {
      cambiar();
      return;
    }
    const transition = doc.startViewTransition(cambiar);
    await transition.ready;
    document.documentElement.animate(
      { clipPath: ['inset(0 0 100% 0)', 'inset(0)'] },
      { duration: 800, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
    );
  };

  return (
    <Button
      variant="ghost"
      className="h-10 w-10 cursor-pointer rounded-full hover:bg-primary/5"
      onClick={toggleTheme}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
    >
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </Button>
  );
}
