import { Suspense } from 'react';
import { CalendarDays, PawPrint, Stethoscope, Syringe } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import CitasPorDiaChart from '@/components/vet/CitasPorDiaChart';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PageHeader from '@/components/vet/PageHeader';
import StatCard from '@/components/vet/StatCard';
import EstadoCitaBadge from '@/components/vet/EstadoCitaBadge';
import {
  buscarPorId,
  citasPorDia,
  obtenerCitas,
  obtenerExpedientes,
  obtenerMascotas,
  obtenerVeterinarios,
} from '@/lib/api';
import { formatoHora, HOY, nombreServicio } from '@/lib/format';

export default function Dashboard() {
  return (
    <Suspense>
      <ContenidoDashboard />
    </Suspense>
  );
}

async function ContenidoDashboard() {
  const [citas, mascotas, veterinarios, expedientes] = await Promise.all([
    obtenerCitas(),
    obtenerMascotas(),
    obtenerVeterinarios(),
    obtenerExpedientes(),
  ]);
  const citasHoy = citas.filter((c) => c.fechaHora.startsWith(HOY));
  const vacunasVencidas = expedientes
    .flatMap((e) => e.vacunas)
    .filter((v) => v.proximaDosis < HOY).length;

  return (
    <>
      <PageHeader title="Dashboard" description="Resumen del día en la clínica" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Citas de hoy" value={citasHoy.length} icon={CalendarDays} />
        <StatCard label="Mascotas registradas" value={mascotas.length} icon={PawPrint} />
        <StatCard
          label="Veterinarios disponibles"
          value={`${veterinarios.filter((v) => v.disponible).length}/${veterinarios.length}`}
          icon={Stethoscope}
        />
        <StatCard label="Vacunas vencidas" value={vacunasVencidas} hint="Según expedientes" icon={Syringe} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Citas por día</CardTitle>
            <CardDescription>Semana actual</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Recharts genera ids aleatorios: se renderiza en cada visita, no en el prerender. */}
            <Suspense fallback={<Skeleton className="h-64 w-full" />}>
              <CitasPorDiaChart data={citasPorDia(citas)} />
            </Suspense>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Agenda de hoy</CardTitle>
            <CardDescription>Citas programadas para el {HOY}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hora</TableHead>
                  <TableHead>Mascota</TableHead>
                  <TableHead>Servicio</TableHead>
                  <TableHead>Veterinario</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {citasHoy.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{formatoHora(c.fechaHora)}</TableCell>
                    <TableCell>{buscarPorId(mascotas, c.mascotaId)?.nombre}</TableCell>
                    <TableCell>{nombreServicio[c.servicio]}</TableCell>
                    <TableCell>{buscarPorId(veterinarios, c.veterinarioId)?.nombre}</TableCell>
                    <TableCell>
                      <EstadoCitaBadge estado={c.estado} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
