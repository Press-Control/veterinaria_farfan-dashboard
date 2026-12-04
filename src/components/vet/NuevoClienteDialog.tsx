'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { crearCliente, mensajeDeError } from '@/lib/api-cliente';

const campos = [
  { name: 'nombre', label: 'Nombre', type: 'text' },
  { name: 'apellidos', label: 'Apellidos', type: 'text' },
  { name: 'telefono', label: 'Teléfono', type: 'tel' },
  { name: 'email', label: 'Correo', type: 'email' },
  { name: 'direccion', label: 'Dirección', type: 'text' },
] as const;

/** Botón + formulario para registrar un dueño; al guardar recarga la página. */
export default function NuevoClienteDialog() {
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
      await crearCliente({
        nombre: texto('nombre'),
        apellidos: texto('apellidos'),
        telefono: texto('telefono'),
        email: texto('email'),
        direccion: texto('direccion'),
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
      <Button onClick={() => cambiarAbierto(true)}>
        <Plus /> Registrar dueño
      </Button>
      <Dialog open={abierto} onOpenChange={cambiarAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar dueño</DialogTitle>
            <DialogDescription>Todos los campos son obligatorios.</DialogDescription>
          </DialogHeader>
          <form onSubmit={guardar} className="grid gap-3">
            {campos.map((c) => (
              <div key={c.name} className="grid gap-1.5">
                <Label htmlFor={`cliente-${c.name}`}>{c.label}</Label>
                <Input id={`cliente-${c.name}`} name={c.name} type={c.type} required />
              </div>
            ))}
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
