import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PageHeader from '@/components/vet/PageHeader';
import NuevaMascotaDialog from '@/components/vet/NuevaMascotaDialog';
import { Suspense } from 'react';
import { buscarPorId, obtenerClientes, obtenerMascotas } from '@/lib/api';
import { edadEnAnios } from '@/lib/format';

export default function Mascotas() {
  return (
    <Suspense>
      <ContenidoMascotas />
    </Suspense>
  );
}

async function ContenidoMascotas() {
  const [mascotas, clientes] = await Promise.all([obtenerMascotas(), obtenerClientes()]);
  const duenos = clientes.map((c) => ({ id: c.id, nombre: `${c.nombre} ${c.apellidos}` }));
  return (
    <>
      <PageHeader
        title="Mascotas"
        description="Pacientes registrados (Perro, Gato, Exotico)"
        actions={<NuevaMascotaDialog duenos={duenos} />}
      />
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Especie</TableHead>
                <TableHead>Raza</TableHead>
                <TableHead>Sexo</TableHead>
                <TableHead className="text-right">Edad</TableHead>
                <TableHead className="text-right">Peso (kg)</TableHead>
                <TableHead>Dueño</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mascotas.map((m) => {
                const dueno = buscarPorId(clientes, m.duenoId);
                return (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.nombre}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{m.especie}</Badge>
                    </TableCell>
                    <TableCell>{m.raza}</TableCell>
                    <TableCell>{m.sexo}</TableCell>
                    <TableCell className="text-right">{edadEnAnios(m.fechaNacimiento)} años</TableCell>
                    <TableCell className="text-right">{m.peso}</TableCell>
                    <TableCell>{dueno ? `${dueno.nombre} ${dueno.apellidos}` : '—'}</TableCell>
                    <TableCell>
                      <NuevaMascotaDialog duenos={duenos} mascota={m} />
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
