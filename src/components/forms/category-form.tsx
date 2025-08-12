'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Loader2, Save, X } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { ImageUpload } from '@/components/ui/image-upload';

const categoryFormSchema = z.object({
  name: z.string().min(2, {
    message: 'Category name must be at least 2 characters.',
  }),
  description: z.string().optional(),
  slug: z.string().min(2, {
    message: 'Slug must be at least 2 characters.',
  }),
  image: z.string().url('Please upload a valid image').optional().or(z.literal('')),
  isActive: z.boolean().default(true),
  parentId: z.string().optional().nullable(),
  metadata: z.record(z.any()).optional(),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

interface CategoryFormProps {
  defaultValues?: Partial<CategoryFormValues>;
  isEditing?: boolean;
  onSubmit: (data: CategoryFormValues) => Promise<void>;
  isLoading: boolean;
  categories?: Array<{ id: string; name: string }>;
}

export function CategoryForm({
  defaultValues,
  isEditing = false,
  onSubmit,
  isLoading,
  categories = [],
}: CategoryFormProps) {
  const router = useRouter();

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: '',
      description: '',
      slug: '',
      isActive: true,
      ...defaultValues,
    },
  });

  // Generate slug from name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    if (!form.getValues('slug') || form.getValues('slug') === '') {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      form.setValue('slug', slug, { shouldValidate: true });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-6 md:col-span-2">
            {/* Category Details */}
            <div className="rounded-lg border bg-card p-6">
              <h3 className="mb-6 text-lg font-medium">Category Details</h3>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Electronics"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            handleNameChange(e);
                          }}
                        />
                      </FormControl>
                      <FormDescription>
                        A descriptive name for your category.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URL Slug</FormLabel>
                      <FormControl>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-muted-foreground">
                            /categories/
                          </span>
                          <Input
                            placeholder="electronics"
                            {...field}
                            className="flex-1"
                          />
                        </div>
                      </FormControl>
                      <FormDescription>
                        The URL-friendly version of the name. Use hyphens instead of spaces.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe this category..."
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        This will be shown on the category page.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => {
                    const { data: session } = useSession();
                    
                    return (
                      <FormItem>
                        <FormLabel>Category Image</FormLabel>
                        <FormControl>
                          <ImageUpload
                            value={field.value ? [field.value] : []}
                            onChange={(urls) => field.onChange(urls[0] || '')}
                            endpoint="categoryImage"
                            multiple={false}
                            maxFiles={1}
                            disabled={isLoading}
                            metadata={{
                              categoryId: defaultValues?.id,
                              userId: session?.user?.id || '',
                            }}
                          />
                        </FormControl>
                        <FormDescription>
                          Upload a high-quality image that represents this category.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-6 md:col-span-1">
            {/* Parent Category */}
            <div className="rounded-lg border bg-card p-6">
              <h3 className="mb-6 text-lg font-medium">Parent Category</h3>
              <FormField
                control={form.control}
                name="parentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parent Category</FormLabel>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={field.value || ''}
                      onChange={(e) =>
                        field.onChange(e.target.value === '' ? null : e.target.value)
                      }
                    >
                      <option value="">No parent category</option>
                      {categories
                        .filter((cat) => cat.id !== defaultValues?.id) // Don't allow selecting self as parent
                        .map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                    </select>
                    <FormDescription>
                      Categories can be nested. Select a parent category to create a hierarchy.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Status */}
            <div className="rounded-lg border bg-card p-6">
              <h3 className="mb-6 text-lg font-medium">Status</h3>
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active</FormLabel>
                      <FormDescription>
                        {field.value
                          ? 'This category is visible to customers.'
                          : 'This category is hidden from customers.'}
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            {/* Form Actions */}
            <div className="flex flex-col space-y-2">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditing ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {isEditing ? 'Update Category' : 'Create Category'}
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isLoading}
              >
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
