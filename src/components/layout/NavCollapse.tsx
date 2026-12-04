'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSidebar } from '@/components/ui/sidebar';
import NavItem from './NavItem';
import sidebaritems, { type ChildItem, type MenuItem } from './sidebaritems';

interface NavCollapseProps {
  /** Por defecto, el menú de la veterinaria (los íconos no pueden cruzar de servidor a cliente). */
  menu?: MenuItem[];
  className?: string;
}

export default function NavCollapse({ menu = sidebaritems, className }: NavCollapseProps) {
  const pathname = usePathname();
  const { state } = useSidebar();
  const isCollapse = state === 'collapsed';

  const isActiveRoute = (item: ChildItem): boolean => {
    if (item.url && pathname === item.url) return true;
    return item.items?.some(isActiveRoute) ?? false;
  };

  return (
    <>
      {menu.map((section, i) => (
        <div key={section.heading ?? i}>
          {section.heading && (
            <span
              className={cn(
                'mb-2 block text-xs font-semibold text-muted-foreground uppercase transition-all duration-200',
                isCollapse && 'text-center group-hover:text-start group-data-[state=expanded]:text-start',
              )}
            >
              {isCollapse ? (
                <>
                  <span className="group-hover:hidden group-data-[state=expanded]:hidden">...</span>
                  <span className="hidden group-hover:inline group-data-[state=expanded]:inline">
                    {section.heading}
                  </span>
                </>
              ) : (
                section.heading
              )}
            </span>
          )}

          {section.items?.map((item) => {
            const active = isActiveRoute(item);
            const key = item.id ?? item.name;

            if (!item.items?.length) {
              return (
                <Link
                  key={key}
                  href={item.url || '#'}
                  target={item.external ? '_blank' : undefined}
                  className={cn('flex items-center gap-3 rounded-md transition-all duration-200', className)}
                >
                  <NavItem item={item} hasChildren={false} isActive={active} />
                </Link>
              );
            }

            return (
              <details key={key} className="group/nav" open={active || item.isActive}>
                <summary className="flex cursor-pointer items-center rounded-md transition-all duration-200">
                  <NavItem item={item} hasChildren className={className} isActive={active} />
                </summary>
                <div className="ml-5 border-l border-border pl-3">
                  <NavCollapse menu={[{ items: item.items }]} className={className} />
                </div>
              </details>
            );
          })}
        </div>
      ))}
    </>
  );
}
