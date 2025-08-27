"use client";

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { X, ShieldCheck, ShieldAlert, Loader2, LockKeyhole, Eye, EyeOff, FileCode } from 'lucide-react';
import { type HtmlInstance, getInstanceById } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export function HtmlViewer({ instanceId }: { instanceId: string }) {
  const [instance, setInstance] = useState<HtmlInstance | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showIframe, setShowIframe] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const lastClickTime = useRef(0);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchInstance() {
      try {
        const data = await getInstanceById(instanceId);
        if (data) {
          setInstance(data);
          if (data.password) {
            setShowPasswordModal(true);
            setInitialLoading(false); // Don't show logo screen, go straight to password
          }
        } else {
          toast({ variant: 'destructive', title: 'Error', description: 'Instance not found.' });
          router.replace('/');
        }
      } catch (error) {
        console.error("Failed to fetch instance data:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load instance.' });
      } finally {
        setLoading(false);
      }
    }
    fetchInstance();
  }, [instanceId, router, toast]);

  useEffect(() => {
    if (!loading && instance && !instance.password) {
      const timer = setTimeout(() => {
        setInitialLoading(false);
      }, 2000); 

      return () => clearTimeout(timer);
    }
  }, [loading, instance]);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === instance?.password) {
      setPasswordError('');
      setShowPasswordModal(false);
      // After correct password, show logo screen
      setInitialLoading(true);
      const timer = setTimeout(() => {
        setInitialLoading(false);
      }, 2000);
      return () => clearTimeout(timer);
    } else {
      setPasswordError('Incorrect password. Please try again.');
    }
  };

  const requestPermissions = async () => {
    try {
        const notificationPermission = await Notification.requestPermission();
        if (notificationPermission !== 'granted') {
            toast({
                title: 'Permission Denied',
                description: 'Notifications from the loaded HTML will not be available.',
                variant: 'destructive'
            });
        }
        
        toast({
            title: 'Ready to Go!',
            description: 'Permissions configured. The HTML content will now be loaded.',
        });

        setPermissionsGranted(true);
        setTimeout(() => setShowIframe(true), 500); // Wait for fade out
    } catch (error) {
        console.error("Permission request error:", error);
        toast({
            title: 'Permission Error',
            description: 'There was an issue setting up permissions.',
            variant: 'destructive'
        });
        setPermissionsGranted(true); // Still proceed even if permissions fail
        setTimeout(() => setShowIframe(true), 500);
    }
  };

  const handleCloseClick = () => {
    const now = Date.now();
    if (now - lastClickTime.current < 400) {
      setShowCloseConfirm(true);
      toast({
        title: 'Çıkma işlemi başlatıldı',
      });
      lastClickTime.current = 0;
    } else {
      lastClickTime.current = now;
    }
  };

  const handleConfirmClose = () => {
    setShowCloseConfirm(false);
    router.push('/');
  };
  
  if (loading) {
    return (
        <div className="h-screen w-screen flex items-center justify-center bg-background">
            <Loader2 className="h-16 w-16 animate-spin text-primary"/>
        </div>
    );
  }

  if (!instance) {
    return (
        <div className="h-screen w-screen flex items-center justify-center bg-background p-4 text-center">
            <div>
                <h1 className="text-2xl font-bold text-destructive">Instance Not Found</h1>
                <p className="text-muted-foreground mt-2">The instance you are looking for does not exist or has been deleted.</p>
                <Button onClick={() => router.push('/')} className="mt-6">Go to Homepage</Button>
            </div>
        </div>
    );
  }
  
  if (initialLoading) {
      return (
        <div className="h-screen w-screen flex items-center justify-center bg-white transition-opacity duration-500">
           {instance.logo ? (
                <Image src={instance.logo} alt={`${instance.name} Logo`} width={200} height={200} className="object-contain" unoptimized/>
            ) : (
                <FileCode className="h-24 w-24 text-muted-foreground" />
            )}
        </div>
      );
  }

  if (showPasswordModal) {
    return (
      <Dialog open={showPasswordModal} onOpenChange={(open) => { if (!open) router.push('/')}}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
                {instance.logo && <Image src={instance.logo} alt="Logo" width={24} height={24} className="rounded-sm" unoptimized/>}
                Password Required
            </DialogTitle>
            <DialogDescription>
              This instance is password protected. Please enter the password to continue.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePasswordSubmit} className="grid gap-4 py-4">
            <div className="relative">
                <Input
                    id="password"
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
             <Button type="submit">Unlock</Button>
          </form>
        </DialogContent>
      </Dialog>
    );
  }

  if (!permissionsGranted) {
    return (
        <div className={`h-screen w-screen flex items-center justify-center bg-background p-4 transition-opacity duration-500 ${!initialLoading ? 'opacity-100' : 'opacity-0'}`}>
            <div className="max-w-md text-center bg-card p-8 rounded-lg shadow-2xl">
                <ShieldCheck className="mx-auto h-16 w-16 text-primary mb-4" />
                <h2 className="text-2xl font-bold mb-2">Permissions Required</h2>
                <p className="text-muted-foreground mb-6">
                    To enable features like background tasks and notifications, the app needs your permission. Your HTML will run in a secure, sandboxed environment.
                </p>
                <Button onClick={requestPermissions} className="w-full" size="lg">
                    <ShieldAlert className="mr-2 h-5 w-5" />
                    Grant Permissions and Run
                </Button>
            </div>
        </div>
    );
  }

  return (
    <div className={`relative h-screen w-screen bg-black transition-opacity duration-500 ${showIframe ? 'opacity-100' : 'opacity-0'}`}>
      <iframe
        title={instance.name}
        srcDoc={instance.html}
        className="h-full w-full border-0"
        sandbox="allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-downloads"
      />
      <Button
        onClick={handleCloseClick}
        variant="ghost"
        className="absolute top-4 right-4 z-50 h-10 w-10 rounded-full p-0 bg-black/20 text-white/70 backdrop-blur-sm transition-all hover:bg-destructive/80 hover:text-white"
        style={{ opacity: 0.2, transition: 'opacity 300ms' }}
        onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.2'}
        aria-label="Close instance"
      >
        <X className="h-5 w-5" />
      </Button>
      <AlertDialog open={showCloseConfirm} onOpenChange={setShowCloseConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Close this instance?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to close "{instance.name}"? Persistent data (localStorage, IndexedDB) will be saved, but any running scripts will stop.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmClose} variant="destructive">Close Instance</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}