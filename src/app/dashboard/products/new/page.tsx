'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ProductForm } from '@/components/forms/product-form';
import { toast } from '@/components/ui/use-toast';

export default function AddProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      
      // TODO: Replace with actual API call to create product
      console.log('Creating product:', data);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: 'Success!',
        description: 'Product has been created successfully.',
      });
      
      // Redirect to products list
      router.push('/dashboard/products');
    } catch (error) {
      console.error('Error creating product:', error);
      toast({
        title: 'Error',
        description: 'Failed to create product. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add New Product</h1>
          <p className="text-muted-foreground">
            Fill in the details below to add a new product to your store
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
      
      <ProductForm 
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      />
    </div>
  );
}
