'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { CategoryForm } from '@/components/forms/category-form';
import { toast } from '@/components/ui/use-toast';
import { trpc } from '@/lib/trpc/client';

export default function AddCategoryPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // TODO: Uncomment when API is ready
  // const utils = trpc.useUtils();
  // const createCategory = trpc.category.create.useMutation({
  //   onSuccess: () => {
  //     utils.category.list.invalidate();
  //   },
  // });

  const handleSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      
      // TODO: Replace with actual API call
      console.log('Creating category:', data);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Example API call:
      // await createCategory.mutateAsync(data);
      
      toast({
        title: 'Success!',
        description: 'Category has been created successfully.',
      });
      
      // Redirect to categories list
      router.push('/dashboard/categories');
    } catch (error: any) {
      console.error('Error creating category:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to create category. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // TODO: Fetch categories for parent category dropdown
  const categories = [
    { id: '1', name: 'Electronics' },
    { id: '2', name: 'Clothing' },
    { id: '3', name: 'Home & Garden' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add New Category</h1>
          <p className="text-muted-foreground">
            Fill in the details below to add a new category to your store
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
      
      <CategoryForm 
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
        categories={categories}
      />
    </div>
  );
}
