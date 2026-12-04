'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Syringe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import CampoSelect from '@/components/vet/CampoSelect';
import { mensajeDeError, registrarVacuna } from '@/lib/api-cliente';

interface Props {
  mascotaId: string;
  mascotaNombre: string;
  veterinarios: { id: string; nombre: string }[];
}

/** Botón + formulario para registrar una vacuna aplicada en el expediente. */
export default function VacunaDialog({ mascotaId, mascotaNombre, veterinarios }: Props) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [veterinarioId, setVeterinarioId] = useState<string | null>(null);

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
      await registrarVacuna(mascotaId, {
        vacuna: texto('vacuna'),
        fechaAplicacion: texto('fechaAplicacion'),
        proximaDosis: texto('proximaDosis'),
        veterinarioId: veterinarioId as string, // si falta, la API responde con el error de validación
      });
      cambiarAbierto(false);
      setVeterinarioId(null);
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
        <Syringe /> Registrar vacuna
      </Button>
      <Dialog open={abierto} onOpenChange={cambiarAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar vacuna · {mascotaNombre}</DialogTitle>
            <DialogDescription>Todos los campos son obligatorios.</DialogDescription>
          </DialogHeader>
          <form onSubmit={guardar} className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor={`vacuna-nombre-${mascotaId}`}>Vacuna</Label>
              <Input id={`vacuna-nombre-${mascotaId}`} name="vacuna" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor={`vacuna-aplicacion-${mascotaId}`}>Fecha de aplicación</Label>
                <Input id={`vacuna-aplicacion-${mascotaId}`} name="fechaAplicacion" type="date" required />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor={`vacuna-proxima-${mascotaId}`}>Próxima dosis</Label>
                <Input id={`vacuna-proxima-${mascotaId}`} name="proximaDosis" type="date" required />
              </div>
            </div>
            <CampoSelect
              label="Veterinario"
              placeholder="Elegir veterinario"
              opciones={veterinarios.map((v) => ({ value: v.id, label: v.nombre }))}
              value={veterinarioId}
              onValueChange={setVeterinarioId}
            />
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
