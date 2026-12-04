'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import CampoSelect from '@/components/vet/CampoSelect';
import { crearCita, editarCita, mensajeDeError } from '@/lib/api-cliente';
import { nombreServicio } from '@/lib/format';
import type { Cita, TipoServicio } from '@/types/domain';

const servicios = Object.entries(nombreServicio).map(([value, label]) => ({ value, label }));

interface Props {
  mascotas: { id: string; nombre: string }[];
  veterinarios: { id: string; nombre: string }[];
  /** Si se pasa, el diálogo edita esa cita; si no, agenda una nueva. */
  cita?: Cita;
}

/** Botón + formulario para agendar o editar una cita; al guardar recarga la página. */
export default function CitaDialog({ mascotas, veterinarios, cita }: Props) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mascotaId, setMascotaId] = useState<string | null>(null);
  const [veterinarioId, setVeterinarioId] = useState<string | null>(null);
  const [servicio, setServicio] = useState<string | null>(null);

  function cambiarAbierto(valor: boolean) {
    if (valor) {
      setMascotaId(cita?.mascotaId ?? null);
      setVeterinarioId(cita?.veterinarioId ?? null);
      setServicio(cita?.servicio ?? null);
    }
    setAbierto(valor);
    setError('');
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const texto = (k: string) => String(form.get(k) ?? '');
    // El campo datetime-local no trae segundos: 'AAAA-MM-DDTHH:mm' → '...:00'.
    const fechaHora = texto('fechaHora');
    const cambios = {
      veterinarioId: veterinarioId as string, // si falta, la API responde con el error de validación
      servicio: servicio as TipoServicio,
      fechaHora: fechaHora.length === 16 ? `${fechaHora}:00` : fechaHora,
      duracionMin: Number(texto('duracionMin')),
      motivo: texto('motivo'),
    };
    setEnviando(true);
    setError('');
    try {
      if (cita) await editarCita(cita.id, cambios);
      else await crearCita({ ...cambios, mascotaId: mascotaId as string });
      cambiarAbierto(false);
      router.refresh();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      {cita ? (
        <Button size="sm" variant="outline" onClick={() => cambiarAbierto(true)}>
          Editar
        </Button>
      ) : (
        <Button onClick={() => cambiarAbierto(true)}>
          <Plus /> Agendar cita
        </Button>
      )}
      <Dialog open={abierto} onOpenChange={cambiarAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{cita ? 'Editar cita' : 'Agendar cita'}</DialogTitle>
            <DialogDescription>
              {cita ? 'El estado se cambia con los botones de la tabla.' : 'Todos los campos son obligatorios.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={guardar} className="grid gap-3">
            <CampoSelect
              label="Mascota"
              placeholder="Elegir mascota"
              opciones={mascotas.map((m) => ({ value: m.id, label: m.nombre }))}
              value={mascotaId}
              onValueChange={setMascotaId}
              disabled={!!cita}
            />
            <CampoSelect
              label="Veterinario"
              placeholder="Elegir veterinario"
              opciones={veterinarios.map((v) => ({ value: v.id, label: v.nombre }))}
              value={veterinarioId}
              onValueChange={setVeterinarioId}
            />
            <CampoSelect label="Servicio" opciones={servicios} value={servicio} onValueChange={setServicio} />
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="cita-fecha">Fecha y hora</Label>
                <Input
                  id="cita-fecha"
                  name="fechaHora"
                  type="datetime-local"
                  defaultValue={cita?.fechaHora.slice(0, 16)}
                  required
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="cita-duracion">Duración (min)</Label>
                <Input
                  id="cita-duracion"
                  name="duracionMin"
                  type="number"
                  min="1"
                  step="1"
                  defaultValue={cita?.duracionMin ?? 30}
                  required
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="cita-motivo">Motivo</Label>
              <Input id="cita-motivo" name="motivo" defaultValue={cita?.motivo} required />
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
