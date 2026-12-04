import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Props {
  label: string;
  placeholder?: string;
  opciones: { value: string; label: string }[];
  value: string | null;
  onValueChange: (valor: string | null) => void;
  disabled?: boolean;
}

/** Etiqueta + Select con la lista de opciones; lo usan los formularios de los diálogos. */
export default function CampoSelect({ label, placeholder = 'Elegir', opciones, value, onValueChange, disabled }: Props) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      <Select items={opciones} value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {opciones.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
