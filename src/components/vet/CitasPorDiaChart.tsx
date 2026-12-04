'use client';

import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';

const chartConfig = {
  citas: { label: 'Citas', color: 'var(--chart-1)' },
} satisfies ChartConfig;

export default function CitasPorDiaChart({ data }: { data: { dia: string; citas: number }[] }) {
  return (
    <ChartContainer config={chartConfig} className="h-64 w-full">
      <BarChart data={data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="dia" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="citas" fill="var(--color-citas)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}
