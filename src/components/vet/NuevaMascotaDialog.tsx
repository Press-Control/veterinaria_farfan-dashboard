'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { crearMascota, editarMascota, mensajeDeError } from '@/lib/api-cliente';
import type { Especie, Mascota, Sexo } from '@/types/domain';

const especies: Especie[] = ['Perro', 'Gato', 'Exotico'];
const sexos: Sexo[] = ['Macho', 'Hembra'];

interface Props {
  duenos: { id: string; nombre: string }[];
  /** Si se pasa, el diálogo edita esa mascota (especie y dueño no se cambian). */
  mascota?: Mascota;
}

/** Botón + formulario para registrar una mascota con selector de dueño, o editarla. */
export default function NuevaMascotaDialog({ duenos, mascota }: Props) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [especie, setEspecie] = useState<Especie | null>(null);
  const [sexo, setSexo] = useState<Sexo | null>(null);
  const [duenoId, setDuenoId] = useState<string | null>(null);

  function cambiarAbierto(valor: boolean) {
    if (valor && mascota) {
      setEspecie(mascota.especie);
      setSexo(mascota.sexo);
      setDuenoId(mascota.duenoId);
    }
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
      const cambios = {
        nombre: texto('nombre'),
        raza: texto('raza'),
        sexo: sexo as Sexo, // si falta, la API responde con el error de validación
        fechaNacimiento: texto('fechaNacimiento'),
        peso: Number(texto('peso')),
      };
      if (mascota) await editarMascota(mascota.id, cambios);
      else await crearMascota({ ...cambios, especie: especie as Especie, duenoId: duenoId as string });
      cambiarAbierto(false);
      setEspecie(null);
      setSexo(null);
      setDuenoId(null);
      router.refresh();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      {mascota ? (
        <Button size="sm" variant="outline" onClick={() => cambiarAbierto(true)}>
          Editar
        </Button>
      ) : (
        <Button onClick={() => cambiarAbierto(true)}>
          <Plus /> Registrar mascota
        </Button>
      )}
      <Dialog open={abierto} onOpenChange={cambiarAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{mascota ? 'Editar mascota' : 'Registrar mascota'}</DialogTitle>
            <DialogDescription>
              {mascota ? 'La especie y el dueño no se pueden cambiar.' : 'Todos los campos son obligatorios.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={guardar} className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="mascota-nombre">Nombre</Label>
              <Input id="mascota-nombre" name="nombre" defaultValue={mascota?.nombre} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Especie</Label>
                <Select
                  items={especies.map((v) => ({ value: v, label: v }))}
                  value={especie}
                  onValueChange={setEspecie}
                  disabled={!!mascota}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Elegir" />
                  </SelectTrigger>
                  <SelectContent>
                    {especies.map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>Sexo</Label>
                <Select items={sexos.map((v) => ({ value: v, label: v }))} value={sexo} onValueChange={setSexo}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Elegir" />
                  </SelectTrigger>
                  <SelectContent>
                    {sexos.map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="mascota-raza">Raza</Label>
              <Input id="mascota-raza" name="raza" defaultValue={mascota?.raza} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="mascota-nacimiento">Fecha de nacimiento</Label>
                <Input
                  id="mascota-nacimiento"
                  name="fechaNacimiento"
                  type="date"
                  defaultValue={mascota?.fechaNacimiento.slice(0, 10)}
                  required
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="mascota-peso">Peso (kg)</Label>
                <Input
                  id="mascota-peso"
                  name="peso"
                  type="number"
                  step="any"
                  min="0"
                  defaultValue={mascota?.peso}
                  required
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Dueño</Label>
              <Select
                items={duenos.map((d) => ({ value: d.id, label: d.nombre }))}
                value={duenoId}
                onValueChange={setDuenoId}
                disabled={!!mascota}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Elegir dueño" />
                </SelectTrigger>
                <SelectContent>
                  {duenos.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
