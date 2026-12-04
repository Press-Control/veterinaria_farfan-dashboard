import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';

/** Layout del panel: sidebar + header + contenido (antes FullLayout de Vite). */
export default function PanelLayout({ children }: LayoutProps<'/'>) {
  return (
    <SidebarProvider defaultOpen style={{ '--sidebar-width-icon': '52px' } as React.CSSProperties}>
      <AppSidebar />
      <SidebarInset className="m-2 overflow-hidden rounded-none! outline outline-border">
        <Header />
        <div className="flex flex-1 flex-col gap-4 p-4">
          <div className="container mx-auto w-full">
            <main>{children}</main>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
