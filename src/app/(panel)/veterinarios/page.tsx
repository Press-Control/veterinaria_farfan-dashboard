import { Stethoscope } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/vet/PageHeader';
import EditarVeterinarioDialog from '@/components/vet/EditarVeterinarioDialog';
import { Suspense } from 'react';
import { obtenerCitas, obtenerVeterinarios } from '@/lib/api';

export default function Veterinarios() {
  return (
    <Suspense>
      <ContenidoVeterinarios />
    </Suspense>
  );
}

async function ContenidoVeterinarios() {
  const [veterinarios, citas] = await Promise.all([obtenerVeterinarios(), obtenerCitas()]);
  return (
    <>
      <PageHeader title="Veterinarios" description="Personal médico (hereda de Empleado → Persona)" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {veterinarios.map((v) => (
          <Card key={v.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-muted">
                    <Stethoscope className="size-5" />
                  </span>
                  <div>
                    <CardTitle>
                      Dr(a). {v.nombre} {v.apellidos}
                    </CardTitle>
                    <CardDescription>{v.especialidad}</CardDescription>
                  </div>
                </div>
                <Badge variant={v.disponible ? 'default' : 'outline'}>
                  {v.disponible ? 'Disponible' : 'Ocupado'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p>
                <span className="text-muted-foreground">Cédula:</span> {v.cedula}
              </p>
              <p>
                <span className="text-muted-foreground">Horario:</span> {v.horario}
              </p>
              <p>
                <span className="text-muted-foreground">Citas asignadas:</span>{' '}
                {citas.filter((c) => c.veterinarioId === v.id).length}
              </p>
              <div className="pt-2">
                <EditarVeterinarioDialog veterinario={v} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
