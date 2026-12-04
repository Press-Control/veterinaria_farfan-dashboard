'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cambiarEstadoCita, mensajeDeError, type AccionCita } from '@/lib/api-cliente';
import type { EstadoCita } from '@/types/domain';

// Mismas transiciones que Cita.js: solo se ofrece lo que el estado permite.
const acciones: Record<EstadoCita, { accion: AccionCita; texto: string }[]> = {
  Pendiente: [
    { accion: 'confirmar', texto: 'Confirmar' },
    { accion: 'cancelar', texto: 'Cancelar' },
  ],
  Confirmada: [
    { accion: 'completar', texto: 'Completar' },
    { accion: 'cancelar', texto: 'Cancelar' },
  ],
  Completada: [],
  Cancelada: [],
};

export default function AccionesCita({ id, estado }: { id: string; estado: EstadoCita }) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  async function ejecutar(accion: AccionCita) {
    setEnviando(true);
    setError('');
    try {
      await cambiarEstadoCita(id, accion);
      router.refresh();
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setEnviando(false);
    }
  }

  if (acciones[estado].length === 0) return <span className="text-muted-foreground">—</span>;
  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex gap-1">
        {acciones[estado].map((a) => (
          <Button
            key={a.accion}
            size="sm"
            variant={a.accion === 'cancelar' ? 'destructive' : 'outline'}
            disabled={enviando}
            onClick={() => ejecutar(a.accion)}
          >
            {a.texto}
          </Button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
