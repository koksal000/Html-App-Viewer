"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FileCode, Trash2, Clock, LockKeyhole, Pencil, Eye, EyeOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { type HtmlInstance, getAllInstances, deleteInstance } from '@/lib/db';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '../ui/skeleton';

export function InstanceList() {
  const [instances, setInstances] = useState<HtmlInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [instanceToDelete, setInstanceToDelete] = useState<string | null>(null);
  const [instanceToEdit, setInstanceToEdit] = useState<HtmlInstance | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();


  useEffect(() => {
    async function fetchInstances() {
      try {
        const data = await getAllInstances();
        setInstances(data);
      } catch (error) {
        console.error("Failed to fetch instances:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchInstances();
  }, []);

  const handleDeleteClick = (id: string) => {
    setInstanceToDelete(id);
  };

  const handleEditClick = (instance: HtmlInstance) => {
    if (instance.password) {
        setInstanceToEdit(instance);
    } else {
        router.push(`/edit/${instance.id}`);
    }
  };

  const handleConfirmDelete = async () => {
    if (instanceToDelete) {
      try {
        await deleteInstance(instanceToDelete);
        setInstances(instances.filter(inst => inst.id !== instanceToDelete));
      } catch (error) {
        console.error("Failed to delete instance:", error);
      } finally {
        setInstanceToDelete(null);
      }
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (instanceToEdit && passwordInput === instanceToEdit.password) {
        setPasswordError('');
        router.push(`/edit/${instanceToEdit.id}?token=${btoa(passwordInput)}`);
        setInstanceToEdit(null);
        setPasswordInput('');
    } else {
        setPasswordError('Incorrect password.');
    }
  }

  const closePasswordModal = () => {
    setInstanceToEdit(null);
    setPasswordInput('');
    setPasswordError('');
  }

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4 rounded" />
              <Skeleton className="mt-2 h-4 w-1/2 rounded" />
            </CardHeader>
            <CardContent className='flex gap-2'>
              <Skeleton className="h-10 w-full rounded" />
              <Skeleton className="h-10 w-10 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (instances.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center mt-10">
        <FileCode className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-xl font-semibold">No Instances Found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Get started by creating a new HTML instance.
        </p>
        <Button asChild className="mt-6" style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
          <Link href="/create">Create New Instance</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {instances.map(instance => (
          <Card key={instance.id} className="flex flex-col transition-all hover:shadow-lg dark:hover:shadow-primary/10">
            <CardHeader className="flex-grow">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="truncate flex-1">
                    {instance.logoUrl && <Image src={instance.logoUrl} alt="logo" width={24} height={24} className="inline-block mr-2 rounded-sm" unoptimized/>}
                    {instance.name}
                </CardTitle>
                {instance.password && <LockKeyhole className="h-4 w-4 text-muted-foreground mt-1" />}
              </div>
              <CardDescription className="flex items-center gap-1.5 text-xs">
                <Clock className="h-3 w-3" />
                Created {formatDistanceToNow(new Date(instance.createdAt), { addSuffix: true })}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-2">
              <Button asChild className="w-full">
                <Link href={`/view/${instance.id}`}>Open</Link>
              </Button>
               <Button
                variant="outline"
                size="icon"
                onClick={() => handleEditClick(instance)}
                aria-label={`Edit ${instance.name}`}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => handleDeleteClick(instance.id)}
                aria-label={`Delete ${instance.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <AlertDialog open={!!instanceToDelete} onOpenChange={(open) => !open && setInstanceToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the instance and all its associated data from this application.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setInstanceToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!instanceToEdit} onOpenChange={closePasswordModal}>
        <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>Password Required</DialogTitle>
                <DialogDescription>
                    This instance is password protected. Please enter the password to edit it.
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handlePasswordSubmit} className="grid gap-4 py-4">
                <div className="relative">
                    <Input
                        id="password-edit"
                        type={showPassword ? "text" : "password"}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="Enter password"
                        className="pr-10"
                    />
                    <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                </div>
                {passwordError && <p className="text-sm text-destructive">{passwordError}</p>}
                <Button type="submit">Unlock and Edit</Button>
            </form>
        </DialogContent>
    </Dialog>
    </>
  );
}