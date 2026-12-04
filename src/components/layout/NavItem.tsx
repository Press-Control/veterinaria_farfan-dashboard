import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';
import type { ChildItem } from './sidebaritems';

interface NavItemProps {
  item: ChildItem;
  hasChildren: boolean;
  className?: string;
  isActive?: boolean;
}

export default function NavItem({ item, hasChildren, className, isActive }: NavItemProps) {
  return (
    <div
      className={cn(
        'group relative my-0.5 flex w-full items-center gap-3 rounded-md px-3 py-2 transition-all duration-200 group-data-[state=collapsed]:px-2.5',
        isActive ? 'bg-primary font-medium text-background' : 'hover:bg-primary/5',
        className,
      )}
    >
      <span className="relative flex w-full items-center gap-2 rounded-md">
        {item.icon && <item.icon className={`h-4 w-4 ${item.color ?? ''}`} />}
        <span className="hide-menu font-medium">{item.name}</span>
        {item.badge && (
          <span
            className={`hide-menu ms-auto rounded-full px-2 py-0.5 text-xs ${
              item.badgeType === 'filled'
                ? 'bg-primary text-white dark:text-black'
                : 'border border-primary text-primary'
            }`}
          >
            {item.badgeContent}
          </span>
        )}
        {hasChildren && (
          <ChevronRight className="hide-menu ms-auto h-4 w-4 transition-transform duration-200 group-open/nav:rotate-90" />
        )}
      </span>
    </div>
  );
}
