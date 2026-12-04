import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PageHeader from '@/components/vet/PageHeader';
import EstadoCitaBadge from '@/components/vet/EstadoCitaBadge';
import AccionesCita from '@/components/vet/AccionesCita';
import { Suspense } from 'react';
import { buscarPorId, obtenerCitas, obtenerMascotas, obtenerVeterinarios } from '@/lib/api';
import { formatoFechaHora, nombreServicio } from '@/lib/format';

export default function Citas() {
  return (
    <Suspense>
      <ContenidoCitas />
    </Suspense>
  );
}

async function ContenidoCitas() {
  const [citas, mascotas, veterinarios] = await Promise.all([
    obtenerCitas(),
    obtenerMascotas(),
    obtenerVeterinarios(),
  ]);
  const ordenadas = [...citas].sort((a, b) => a.fechaHora.localeCompare(b.fechaHora));

  return (
    <>
      <PageHeader
        title="Citas"
        description="Agenda: Pendiente → Confirmada → Completada o Cancelada"
        actions={
          <Button disabled>
            <Plus /> Agendar cita
          </Button>
        }
      />
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha y hora</TableHead>
                <TableHead className="text-right">Duración</TableHead>
                <TableHead>Mascota</TableHead>
                <TableHead>Veterinario</TableHead>
                <TableHead>Servicio</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ordenadas.map((c) => {
                const vet = buscarPorId(veterinarios, c.veterinarioId);
                return (
                  <TableRow key={c.id}>
                    <TableCell>{formatoFechaHora(c.fechaHora)}</TableCell>
                    <TableCell className="text-right">{c.duracionMin} min</TableCell>
                    <TableCell className="font-medium">{buscarPorId(mascotas, c.mascotaId)?.nombre}</TableCell>
                    <TableCell>{vet ? `${vet.nombre} ${vet.apellidos}` : '—'}</TableCell>
                    <TableCell>{nombreServicio[c.servicio]}</TableCell>
                    <TableCell>{c.motivo}</TableCell>
                    <TableCell>
                      <EstadoCitaBadge estado={c.estado} />
                    </TableCell>
                    <TableCell>
                      <AccionesCita id={c.id} estado={c.estado} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
