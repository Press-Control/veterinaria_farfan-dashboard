import type { ReactNode } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

/** Encabezado de página con migas de pan (adaptado de BreadcrumbComp del template). */
export default function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <Card className="mb-4 rounded-xl border bg-background px-6 py-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <ol className="mb-1 flex items-center gap-2 text-xs text-muted-foreground" aria-label="Breadcrumb">
            <li>
              <Link href="/" className="hover:text-foreground">
                Inicio
              </Link>
            </li>
            <li>/</li>
            <li aria-current="page">{title}</li>
          </ol>
          <h1 className="text-xl font-semibold">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions}
      </div>
    </Card>
  );
}
