import { Banknote } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-primary text-primary-foreground shadow-md sticky top-0 z-50">
      <div className="container mx-auto flex h-16 items-center gap-4 px-4 md:px-6">
        <Banknote className="h-8 w-8" />
        <h1 className="text-xl md:text-2xl font-headline tracking-tight">
          Shiva FD Navigator
        </h1>
      </div>
    </header>
  );
}
