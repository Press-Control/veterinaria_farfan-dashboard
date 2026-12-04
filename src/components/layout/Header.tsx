'use client';

import { PanelLeft, UserRound } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import FullLogo from './FullLogo';
import ThemeToggle from './ThemeToggle';

const Header = () => {
  const { toggleSidebar } = useSidebar();

  return (
    <header className="sticky top-0 z-2 border-b border-border bg-background">
      <nav className="mx-auto flex flex-wrap items-center justify-between p-2">
        <div className="flex items-center gap-2">
          <div className="block lg:hidden">
            <FullLogo />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="cursor-pointer rounded-full p-2 transition hover:bg-primary/5"
            onClick={toggleSidebar}
            aria-label="Mostrar u ocultar menú"
          >
            <PanelLeft size={21} />
          </Button>
          <Separator orientation="vertical" className="mr-4 ml-2 h-4 w-px self-center bg-border max-lg:hidden" />
          <span className="hidden text-sm text-muted-foreground sm:block">Sistema de gestión clínica</span>
        </div>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          {/* Sin login real: el rol se elegirá en la interfaz (ver docs/01-vision-alcance.md). */}
          <Badge variant="outline" className="gap-1">
            <UserRound /> Recepcionista
          </Badge>
        </div>
      </nav>
    </header>
  );
};

export default Header;
