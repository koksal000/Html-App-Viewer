"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { getInstanceById, updateInstance, type HtmlInstance } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

const formSchema = z.object({
  name: z.string().min(1, 'Instance name is required.').max(50),
  logoUrl: z.string().url('Please enter a valid URL.').optional().or(z.literal('')),
  password: z.string().optional(),
});

function EditInstanceFormComponent({ instanceId }: { instanceId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [instance, setInstance] = useState<HtmlInstance | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      logoUrl: '',
      password: '',
    },
  });

  useEffect(() => {
    const token = searchParams.get('token');

    async function fetchAndVerify() {
      try {
        const data = await getInstanceById(instanceId);
        if (data) {
          if (data.password) {
            if (token && atob(token) === data.password) {
              setInstance(data);
              form.reset({
                name: data.name,
                logoUrl: data.logoUrl || '',
                password: '', // Keep password blank for security
              });
            } else {
              toast({ variant: 'destructive', title: 'Unauthorized', description: 'You do not have permission to edit this instance.' });
              router.replace('/');
              return;
            }
          } else {
            setInstance(data);
            form.reset({
              name: data.name,
              logoUrl: data.logoUrl || '',
              password: '',
            });
          }
        } else {
          toast({ variant: 'destructive', title: 'Error', description: 'Instance not found.' });
          router.replace('/');
        }
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load instance data.' });
        router.replace('/');
      } finally {
        setAuthLoading(false);
      }
    }

    fetchAndVerify();
  }, [instanceId, router, toast, form, searchParams]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!instance) return;
    setLoading(true);
    try {
      const updatedInstance: HtmlInstance = {
        ...instance,
        name: values.name,
        logoUrl: values.logoUrl,
        password: values.password ? values.password : instance.password,
      };

      if (values.password === '') {
          // If user leaves it blank, respect that. If it had a password, keep it.
          // To REMOVE password, we need another mechanism, maybe a checkbox.
          // For now, leaving it blank means "don't change". Let's refine.
          // If the user submits an empty string, and there was a password, we keep the old one.
          // A better UX would be "Leave blank to keep unchanged".
          if (instance.password) {
            updatedInstance.password = instance.password;
          } else {
            delete updatedInstance.password;
          }
      } else {
          updatedInstance.password = values.password;
      }
      // If user provides an empty string in password field but it was not password protected before, it will remain not password protected
      if (!values.password && !instance.password) {
        delete updatedInstance.password;
      }


      await updateInstance(updatedInstance);

      toast({
        title: "Success!",
        description: `Instance "${values.name}" updated.`,
      });

      router.push('/');
    } catch (error) {
      console.error("Failed to update instance:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem updating your instance.",
      });
      setLoading(false);
    }
  }

  if (authLoading || !instance) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-7 w-1/2" />
                <Skeleton className="h-4 w-3/4 mt-2" />
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <Skeleton className="h-11 w-full" />
            </CardContent>
        </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Editing "{instance.name}"</CardTitle>
        <CardDescription>Update instance details. HTML code cannot be changed.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instance Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="logoUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Logo URL</FormLabel>
                  <FormControl>
                    <Input type="url" placeholder="https://example.com/logo.png" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                        <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Leave blank to keep current password"
                            {...field}
                            className="pr-10"
                        />
                         <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => setShowPassword(!showPassword)}>
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export function EditInstanceForm({ instanceId }: { instanceId: string }) {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <EditInstanceFormComponent instanceId={instanceId} />
        </Suspense>
    )
}