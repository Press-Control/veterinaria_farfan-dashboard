import { Badge } from '@/components/ui/badge';
import type { EstadoCita } from '@/types/domain';

const variante: Record<EstadoCita, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  Pendiente: 'outline',
  Confirmada: 'secondary',
  Completada: 'default',
  Cancelada: 'destructive',
};

export default function EstadoCitaBadge({ estado }: { estado: EstadoCita }) {
  return <Badge variant={variante[estado]}>{estado}</Badge>;
}
