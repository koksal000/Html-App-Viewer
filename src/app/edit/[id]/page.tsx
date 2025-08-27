import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { EditInstanceForm } from '@/components/app/EditInstanceForm';
import { Button } from '@/components/ui/button';

export default function EditPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
       <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
            <h1 className="text-xl font-bold">Edit Instance</h1>
            <Button asChild variant="ghost">
                <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Instances
                </Link>
            </Button>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8 md:px-6">
        <div className="mx-auto max-w-3xl">
            <EditInstanceForm instanceId={params.id} />
        </div>
      </main>
    </div>
  );
}