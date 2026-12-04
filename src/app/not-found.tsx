import Link from 'next/link';
import { PawPrint } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <PawPrint className="mx-auto mb-6 size-16 text-muted-foreground" />
        <h1 className="mb-4 text-4xl text-foreground">404</h1>
        <p className="text-lg text-foreground">La página que buscas no existe.</p>
        <Button className="mt-6" nativeButton={false} render={<Link href="/" />}>
          Volver al inicio
        </Button>
      </div>
    </div>
  );
}
