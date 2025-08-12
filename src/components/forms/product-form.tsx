'use client';

// ... (previous imports remain the same)

const productFormSchema = z.object({
  // ... (previous schema remains the same)
  images: z
    .array(z.string().url('Please enter a valid URL'))
    .min(1, 'At least one image is required')
    .max(10, 'Maximum of 10 images allowed'),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

// ... (mock categories and props interface remain the same)

export function ProductForm({
  defaultValues,
  isEditing = false,
  onSubmit,
  isLoading,
}: ProductFormProps) {
  // ... (previous state and form setup remains the same)

  // Continue from where we left off in the form JSX
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid gap-6 md:grid-cols-3">
          {/* Left column (2/3) - Product Details, Pricing, Inventory */}
          <div className="space-y-6 md:col-span-2">
            {/* ... (previous form sections remain the same) */}
            
            {/* Shipping section continued */}
            {form.watch('requiresShipping') && (
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="images"
                  render={({ field }) => {
                    const { data: session } = useSession();
                    
                    return (
                      <FormItem>
                        <FormLabel>Images</FormLabel>
                        <FormControl>
                          <ImageUpload
                            value={field.value}
                            onChange={field.onChange}
                            endpoint="productImage"
                            multiple={true}
                            maxFiles={10}
                            disabled={isLoading}
                            metadata={{
                              productId: initialData?.id,
                              userId: session?.user?.id || '',
                            }}
                          />
                        </FormControl>
                        <FormDescription>
                          Add up to 10 images. The first image will be used as the main display image.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>
            )}
          </div>
          
          {/* Right column (1/3) - Status, Categories, Tax */}
          <div className="space-y-6 md:col-span-1">
            {/* ... (previous right column sections remain the same) */}
            
            {/* Tax section */}
            <div className="rounded-lg border bg-card p-6">
              <h3 className="mb-6 text-lg font-medium">Tax</h3>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="isTaxable"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Charge tax on this product
                        </FormLabel>
                        <FormDescription>
                          Will apply the default tax rate.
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
            </div>
            
            {/* Form actions */}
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
                    {isEditing ? 'Update Product' : 'Create Product'}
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
