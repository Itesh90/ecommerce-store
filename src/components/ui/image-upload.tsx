'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useUploadThing } from '@/lib/uploadthing';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Loader2, Upload, X, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type ImageUploadProps = {
  value?: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  disabled?: boolean;
  endpoint: 'productImage' | 'categoryImage';
  metadata?: Record<string, unknown>;
};

export function ImageUpload({
  value = [],
  onChange,
  multiple = false,
  maxFiles = 5,
  maxSize = 4 * 1024 * 1024, // 4MB
  disabled = false,
  endpoint,
  metadata = {},
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const { startUpload, isUploading: isUploadThingUploading } = useUploadThing(
    endpoint,
    {
      onClientUploadComplete: (res) => {
        const urls = res.map((file) => file.url);
        onChange([...value, ...urls]);
        setUploadProgress(0);
        setIsUploading(false);
      },
      onUploadError: (error: Error) => {
        console.error('Error uploading files:', error);
        // Handle error (e.g., show toast)
        setUploadProgress(0);
        setIsUploading(false);
      },
      onUploadProgress: (progress) => {
        setUploadProgress(progress);
      },
      onUploadBegin: () => {
        setIsUploading(true);
        setUploadProgress(0);
      },
    }
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (disabled) return;
      
      // Apply client-side validation
      const files = acceptedFiles.slice(0, maxFiles - value.length);
      
      if (files.length === 0) return;
      
      // Start the upload
      startUpload(files, metadata);
    },
    [disabled, maxFiles, value.length, startUpload, metadata]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif'],
    },
    maxSize,
    multiple,
    disabled: disabled || isUploading || value.length >= maxFiles,
  });

  const removeImage = (url: string) => {
    onChange(value.filter((image) => image !== url));
  };

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-muted-foreground/50',
          (disabled || isUploading || value.length >= maxFiles) && 'opacity-60 cursor-not-allowed'
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center space-y-2">
          {isUploading ? (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Uploading... {Math.round(uploadProgress)}%
              </p>
              {uploadProgress > 0 && (
                <Progress value={uploadProgress} className="w-full max-w-xs" />
              )}
            </>
          ) : (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Upload className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-primary">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">
                {multiple 
                  ? `Up to ${maxFiles} images (max ${maxSize / (1024 * 1024)}MB each)`
                  : `Single image (max ${maxSize / (1024 * 1024)}MB)`}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Preview */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {value.map((url) => (
            <div key={url} className="relative aspect-square overflow-hidden rounded-md border">
              <img
                src={url}
                alt="Preview"
                className="h-full w-full object-cover"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute right-1 top-1 h-6 w-6 rounded-full"
                onClick={(e) => {
                  e.stopPropagation();
                  removeImage(url);
                }}
                disabled={disabled || isUploading}
              >
                <X className="h-3 w-3" />
                <span className="sr-only">Remove image</span>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
