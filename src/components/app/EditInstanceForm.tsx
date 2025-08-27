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

const MAX_LOGO_SIZE_MB = 10;

const formSchema = z.object({
  name: z.string().min(1, 'Instance name is required.').max(50),
  logo: z.string().optional(),
  logoFile: z.any().optional(),
  password: z.string().optional(),
  removeLogo: z.boolean().optional(),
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
      logo: '',
      password: '',
      removeLogo: false,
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
                logo: data.logo || '',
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
              logo: data.logo || '',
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

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        form.setError('logoFile', { type: 'custom', message: 'Please select an image file.' });
        form.setValue('logo', instance?.logo || '');
        return;
      }
      if (file.size > MAX_LOGO_SIZE_MB * 1024 * 1024) {
        form.setError('logoFile', { type: 'custom', message: `Logo size cannot exceed ${MAX_LOGO_SIZE_MB}MB.` });
        form.setValue('logo', instance?.logo || '');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        form.setValue('logo', dataUrl, { shouldValidate: true });
        form.clearErrors('logoFile');
      };
      reader.onerror = () => {
        form.setError('logoFile', { type: 'custom', message: 'Error reading file.' });
        form.setValue('logo', instance?.logo || '');
      };
      reader.readAsDataURL(file);
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!instance) return;
    setLoading(true);
    try {
      const updatedInstance: HtmlInstance = {
        ...instance,
        name: values.name,
        logo: values.removeLogo ? '' : values.logo,
        password: values.password ? values.password : instance.password,
      };

      if (values.password === '') {
          if (instance.password) {
            updatedInstance.password = instance.password;
          } else {
            delete updatedInstance.password;
          }
      } else {
          updatedInstance.password = values.password;
      }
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
              name="logoFile"
              render={() => (
                <FormItem>
                  <FormLabel>New Logo (Optional)</FormLabel>
                  <FormControl>
                     <Input 
                      type="file" 
                      accept="image/*"
                      onChange={handleLogoFileChange}
                      className="file:text-primary file:font-semibold"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {form.getValues("logo") && (
                 <FormField
                    control={form.control}
                    name="removeLogo"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <FormLabel>Remove Logo</FormLabel>
                                <FormDescription>
                                    Check this box to remove the current logo.
                                </FormDescription>
                            </div>
                            <FormControl>
                                <Input 
                                    type="checkbox"
                                    checked={field.value}
                                    onChange={field.onChange}
                                    className="h-4 w-4"
                                />
                            </FormControl>
                        </FormItem>
                    )}
                    />
            )}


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
