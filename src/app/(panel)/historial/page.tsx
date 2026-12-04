import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PageHeader from '@/components/vet/PageHeader';
import ConsultaDialog from '@/components/vet/ConsultaDialog';
import VacunaDialog from '@/components/vet/VacunaDialog';
import { Suspense } from 'react';
import { buscarPorId, obtenerCitas, obtenerExpedientes, obtenerMascotas, obtenerVeterinarios } from '@/lib/api';
import { formatoFecha, formatoFechaHora, HOY, nombreServicio } from '@/lib/format';

export default function Historial() {
  return (
    <Suspense>
      <ContenidoHistorial />
    </Suspense>
  );
}

async function ContenidoHistorial() {
  const [expedientes, mascotas, veterinarios, citas] = await Promise.all([
    obtenerExpedientes(),
    obtenerMascotas(),
    obtenerVeterinarios(),
    obtenerCitas(),
  ]);
  const citasConConsulta = new Set(expedientes.flatMap((e) => e.consultas.map((c) => c.citaId)));
  const opcionesVets = veterinarios.map((v) => ({ id: v.id, nombre: `${v.nombre} ${v.apellidos}` }));
  return (
    <>
      <PageHeader
        title="Historial clínico"
        description="Expediente de cada mascota: consultas, vacunas y alergias"
      />
      <div className="flex flex-col gap-4">
        {expedientes.map((exp) => {
          const mascota = buscarPorId(mascotas, exp.mascotaId);
          // Solo citas de esta mascota, no canceladas y sin consulta registrada.
          const citasLibres = citas
            .filter((c) => c.mascotaId === exp.mascotaId && c.estado !== 'Cancelada' && !citasConConsulta.has(c.id))
            .map((c) => ({
              id: c.id,
              etiqueta: `${formatoFechaHora(c.fechaHora)} · ${nombreServicio[c.servicio]} · ${c.estado}`,
              fecha: c.fechaHora.slice(0, 10),
            }));
          return (
            <Card key={exp.id}>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <CardTitle>
                      {mascota?.nombre}{' '}
                      <span className="font-normal text-muted-foreground">· {mascota?.especie}</span>
                    </CardTitle>
                    <CardDescription>
                      Alergias: {exp.alergias.length ? exp.alergias.join(', ') : 'ninguna registrada'}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <ConsultaDialog
                      mascotaId={exp.mascotaId}
                      mascotaNombre={mascota?.nombre ?? exp.mascotaId}
                      citas={citasLibres}
                    />
                    <VacunaDialog
                      mascotaId={exp.mascotaId}
                      mascotaNombre={mascota?.nombre ?? exp.mascotaId}
                      veterinarios={opcionesVets}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section>
                  <h2 className="mb-2 text-sm font-semibold">Consultas</h2>
                  {exp.consultas.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Sin consultas.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Diagnóstico</TableHead>
                          <TableHead>Receta</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {exp.consultas.map((c) => (
                          <TableRow key={c.id}>
                            <TableCell>{formatoFecha(c.fecha)}</TableCell>
                            <TableCell className="whitespace-normal">{c.diagnostico}</TableCell>
                            <TableCell className="whitespace-normal">{c.receta.join('; ') || '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </section>
                <section>
                  <h2 className="mb-2 text-sm font-semibold">Vacunas</h2>
                  {exp.vacunas.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Sin vacunas registradas.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Vacuna</TableHead>
                          <TableHead>Aplicada</TableHead>
                          <TableHead>Próxima dosis</TableHead>
                          <TableHead>Aplicó</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {exp.vacunas.map((v) => (
                          <TableRow key={v.id}>
                            <TableCell>{v.vacuna}</TableCell>
                            <TableCell>{formatoFecha(v.fechaAplicacion)}</TableCell>
                            <TableCell>
                              {formatoFecha(v.proximaDosis)}{' '}
                              {v.proximaDosis < HOY && <Badge variant="destructive">Vencida</Badge>}
                            </TableCell>
                            <TableCell>{buscarPorId(veterinarios, v.veterinarioId)?.nombre}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </section>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
