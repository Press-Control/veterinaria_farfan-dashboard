import type { LucideIcon } from 'lucide-react';
import { CardContent } from '@/components/ui/card';
import { DashboardCard } from '@/components/shared/dashboard-card';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
}

export default function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <DashboardCard className="py-6">
      <CardContent className="flex items-start justify-between px-6">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold">{value}</p>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className="w-fit rounded-md border border-border p-2.5">
          <Icon size={16} />
        </div>
      </CardContent>
    </DashboardCard>
  );
}
