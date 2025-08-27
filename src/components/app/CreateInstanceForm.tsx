"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { addInstance } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2 } from 'lucide-react';

const MAX_LOGO_SIZE_MB = 10;

const formSchema = z.object({
  name: z.string().min(1, 'Instance name is required.').max(50),
  htmlCode: z.string().optional(),
  htmlFile: z.any().optional(),
  password: z.string().optional(),
  logo: z.string().optional(),
  logoFile: z.any().optional(),
}).refine(data => (data.htmlCode && data.htmlCode.length > 0) || data.htmlFile, {
  message: "Either paste HTML code or upload a valid HTML file.",
  path: ["htmlCode"],
});

export function CreateInstanceForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      htmlCode: '',
      password: '',
      logo: '',
    },
  });

  const handleHtmlFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'text/html') {
          form.setError('htmlFile', { type: 'custom', message: 'Please select an HTML file.' });
          form.setValue('htmlCode', '');
          return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        form.setValue('htmlCode', content, { shouldValidate: true });
        form.clearErrors('htmlFile');
      };
      reader.onerror = () => {
        form.setError('htmlFile', { type: 'custom', message: 'Error reading file.' });
        form.setValue('htmlCode', '');
      };
      reader.readAsText(file);
    }
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        form.setError('logoFile', { type: 'custom', message: 'Please select an image file.' });
        form.setValue('logo', '');
        return;
      }
      if (file.size > MAX_LOGO_SIZE_MB * 1024 * 1024) {
        form.setError('logoFile', { type: 'custom', message: `Logo size cannot exceed ${MAX_LOGO_SIZE_MB}MB.` });
        form.setValue('logo', '');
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
        form.setValue('logo', '');
      };
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      if (!values.htmlCode) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "No HTML content provided.",
        });
        setLoading(false);
        return;
      }

      const newInstance = {
        id: crypto.randomUUID(),
        name: values.name,
        html: values.htmlCode,
        createdAt: new Date(),
        password: values.password,
        logo: values.logo,
      };

      await addInstance(newInstance);

      toast({
        title: "Success!",
        description: `Instance "${values.name}" created.`,
      });

      router.push(`/view/${newInstance.id}`);
    } catch (error) {
      console.error("Failed to create instance:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem creating your instance.",
      });
      setLoading(false);
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Instance Details</CardTitle>
        <CardDescription>Provide a name and your HTML content to get started.</CardDescription>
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
                    <Input placeholder="e.g., My Awesome App" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Tabs defaultValue="code" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="code">HTML Code</TabsTrigger>
                <TabsTrigger value="file">Upload File</TabsTrigger>
              </TabsList>
              <TabsContent value="code" className="mt-4">
                <FormField
                  control={form.control}
                  name="htmlCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">HTML Code</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="<!DOCTYPE html>..."
                          className="min-h-[300px] font-mono text-sm"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>
              <TabsContent value="file" className="mt-4">
                <FormField
                    control={form.control}
                    name="htmlFile"
                    render={() => (
                        <FormItem>
                            <FormLabel>HTML File</FormLabel>
                            <FormControl>
                                <Input 
                                  type="file" 
                                  accept=".html,text/html"
                                  onChange={handleHtmlFileChange}
                                  className="file:text-primary file:font-semibold"
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
              </TabsContent>
            </Tabs>

            <FormField
              control={form.control}
              name="logoFile"
              render={() => (
                <FormItem>
                  <FormLabel>Logo (Optional)</FormLabel>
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

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password (Optional)</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Leave blank for no password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? 'Creating...' : 'Create and Run Instance'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
