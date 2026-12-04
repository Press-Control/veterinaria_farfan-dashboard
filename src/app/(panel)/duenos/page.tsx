import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PageHeader from '@/components/vet/PageHeader';
import NuevoClienteDialog from '@/components/vet/NuevoClienteDialog';
import { Suspense } from 'react';
import { buscarPorId, obtenerClientes, obtenerMascotas } from '@/lib/api';

export default function Duenos() {
  return (
    <Suspense>
      <ContenidoDuenos />
    </Suspense>
  );
}

async function ContenidoDuenos() {
  const [clientes, mascotas] = await Promise.all([obtenerClientes(), obtenerMascotas()]);
  return (
    <>
      <PageHeader
        title="Dueños"
        description="Clientes de la clínica y sus mascotas"
        actions={<NuevoClienteDialog />}
      />
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Correo</TableHead>
                <TableHead>Dirección</TableHead>
                <TableHead>Mascotas</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clientes.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    {c.nombre} {c.apellidos}
                  </TableCell>
                  <TableCell>{c.telefono}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.direccion}</TableCell>
                  <TableCell>
                    {c.mascotaIds.map((id) => buscarPorId(mascotas, id)?.nombre).filter(Boolean).join(', ')}
                  </TableCell>
                  <TableCell>
                    <NuevoClienteDialog cliente={c} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
