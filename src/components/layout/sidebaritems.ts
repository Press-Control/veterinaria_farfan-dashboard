import {
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  PawPrint,
  Stethoscope,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface ChildItem {
  id?: number | string;
  name: string;
  icon?: LucideIcon;
  items?: ChildItem[];
  url?: string;
  color?: string;
  badge?: boolean;
  badgeType?: string;
  badgeContent?: string;
  isActive?: boolean;
  external?: boolean;
}

export interface MenuItem {
  heading?: string;
  items?: ChildItem[];
}

/** Menú lateral: un módulo de la veterinaria por entrada. */
const SidebarContent: MenuItem[] = [
  {
    heading: 'General',
    items: [{ id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, url: '/' }],
  },
  {
    heading: 'Pacientes',
    items: [
      { id: 'mascotas', name: 'Mascotas', icon: PawPrint, url: '/mascotas' },
      { id: 'duenos', name: 'Dueños', icon: Users, url: '/duenos' },
      { id: 'historial', name: 'Historial clínico', icon: ClipboardList, url: '/historial' },
    ],
  },
  {
    heading: 'Clínica',
    items: [
      { id: 'citas', name: 'Citas', icon: CalendarDays, url: '/citas' },
      { id: 'veterinarios', name: 'Veterinarios', icon: Stethoscope, url: '/veterinarios' },
    ],
  },
];

export default SidebarContent;
