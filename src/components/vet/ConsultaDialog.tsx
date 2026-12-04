'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import CampoSelect from '@/components/vet/CampoSelect';
import { mensajeDeError, registrarConsulta } from '@/lib/api-cliente';

interface Props {
  mascotaId: string;
  mascotaNombre: string;
  /** Citas de la mascota que aún no tienen consulta; `fecha` es 'AAAA-MM-DD'. */
  citas: { id: string; etiqueta: string; fecha: string }[];
}

/** Botón + formulario para registrar una consulta (y su receta) en el expediente. */
export default function ConsultaDialog({ mascotaId, mascotaNombre, citas }: Props) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [citaId, setCitaId] = useState<string | null>(null);
  const [fecha, setFecha] = useState('');

  function cambiarAbierto(valor: boolean) {
    setAbierto(valor);
    setError('');
  }

  function elegirCita(id: string | null) {
    setCitaId(id);
    const cita = citas.find((c) => c.id === id);
    if (cita) setFecha(cita.fecha); // la consulta normalmente es el día de la cita
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const texto = (k: string) => String(form.get(k) ?? '');
    setEnviando(true);
    setError('');
    try {
      await registrarConsulta(mascotaId, {
        citaId: citaId as string, // si falta, la API responde con el error de validación
        fecha,
        diagnostico: texto('diagnostico'),
        peso: Number(texto('peso')),
        temperatura: Number(texto('temperatura')),
        // una indicación por línea; las líneas vacías no cuentan
        receta: texto('receta').split('\n').map((l) => l.trim()).filter(Boolean),
      });
      cambiarAbierto(false);
      setCitaId(null);
      setFecha('');
      router.refresh();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <Button size="sm" onClick={() => cambiarAbierto(true)}>
        <Plus /> Nueva consulta
      </Button>
      <Dialog open={abierto} onOpenChange={cambiarAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva consulta · {mascotaNombre}</DialogTitle>
            <DialogDescription>
              {citas.length === 0
                ? 'No hay citas sin consulta para esta mascota: agenda una cita primero.'
                : 'La consulta queda ligada a la cita; el veterinario es el de la cita.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={guardar} className="grid gap-3">
            <CampoSelect
              label="Cita"
              placeholder="Elegir cita"
              opciones={citas.map((c) => ({ value: c.id, label: c.etiqueta }))}
              value={citaId}
              onValueChange={elegirCita}
            />
            <div className="grid gap-1.5">
              <Label htmlFor={`consulta-fecha-${mascotaId}`}>Fecha</Label>
              <Input
                id={`consulta-fecha-${mascotaId}`}
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`consulta-diagnostico-${mascotaId}`}>Diagnóstico</Label>
              <Input id={`consulta-diagnostico-${mascotaId}`} name="diagnostico" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor={`consulta-peso-${mascotaId}`}>Peso (kg)</Label>
                <Input id={`consulta-peso-${mascotaId}`} name="peso" type="number" step="any" min="0" required />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor={`consulta-temperatura-${mascotaId}`}>Temperatura (°C)</Label>
                <Input
                  id={`consulta-temperatura-${mascotaId}`}
                  name="temperatura"
                  type="number"
                  step="any"
                  min="0"
                  required
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`consulta-receta-${mascotaId}`}>Receta (opcional, una indicación por línea)</Label>
              <Textarea id={`consulta-receta-${mascotaId}`} name="receta" />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => cambiarAbierto(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={enviando}>
                {enviando ? 'Guardando…' : 'Guardar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
