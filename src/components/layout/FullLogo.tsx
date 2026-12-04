import { PawPrint } from 'lucide-react';
import Link from 'next/link';

const FullLogo = () => {
  return (
    <Link href="/" className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <PawPrint className="size-4" />
      </span>
      <span className="hide-menu text-base leading-tight font-semibold">Veterinaria Farfán</span>
    </Link>
  );
};

export default FullLogo;
