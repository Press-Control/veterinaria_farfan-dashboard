'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { editarVeterinario, mensajeDeError } from '@/lib/api-cliente';
import type { Veterinario } from '@/types/domain';

/** Botón + formulario para editar especialidad, horario y disponibilidad; al guardar recarga la página. */
export default function EditarVeterinarioDialog({ veterinario }: { veterinario: Veterinario }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  function cambiarAbierto(valor: boolean) {
    setAbierto(valor);
    setError('');
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const texto = (k: string) => String(form.get(k) ?? '');
    setEnviando(true);
    setError('');
    try {
      await editarVeterinario(veterinario.id, {
        especialidad: texto('especialidad'),
        horario: texto('horario'),
        disponible: form.get('disponible') === 'on',
      });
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
      <Button size="sm" variant="outline" onClick={() => cambiarAbierto(true)}>
        Editar
      </Button>
      <Dialog open={abierto} onOpenChange={cambiarAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Editar a {veterinario.nombre} {veterinario.apellidos}
            </DialogTitle>
            <DialogDescription>Especialidad, horario y disponibilidad.</DialogDescription>
          </DialogHeader>
          <form onSubmit={guardar} className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor={`vet-especialidad-${veterinario.id}`}>Especialidad</Label>
              <Input
                id={`vet-especialidad-${veterinario.id}`}
                name="especialidad"
                defaultValue={veterinario.especialidad}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`vet-horario-${veterinario.id}`}>Horario</Label>
              <Input id={`vet-horario-${veterinario.id}`} name="horario" defaultValue={veterinario.horario} required />
            </div>
            <div className="flex items-center gap-2">
              <input
                id={`vet-disponible-${veterinario.id}`}
                name="disponible"
                type="checkbox"
                defaultChecked={veterinario.disponible}
                className="size-4"
              />
              <Label htmlFor={`vet-disponible-${veterinario.id}`}>Disponible</Label>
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
