import { FdCalculator } from '@/components/app/fd-calculator';
import { Header } from '@/components/app/header';
import { RateSuggester } from '@/components/app/rate-suggester';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-8">
            <FdCalculator />
          </div>
          <div className="space-y-8">
            <RateSuggester />
          </div>
        </div>
      </main>
      <footer className="text-center p-4 text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Shiva FD Navigator. All rights reserved.</p>
      </footer>
    </div>
  );
}
