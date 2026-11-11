import { Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
    value?: File | string | null;
    onChange: (file: File | null) => void;
    error?: string;
    className?: string;
    label?: string;
    helperText?: string;
}

export function ImageUpload({
    value,
    onChange,
    error,
    className,
    label,
    helperText = 'PNG, JPG, WEBP or GIF up to 2MB',
}: ImageUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        if (!value) {
            setPreviewUrl(null);
            return;
        }

        if (typeof value === 'string') {
            setPreviewUrl(value);
            return;
        }

        if (value instanceof File) {
            const objectUrl = URL.createObjectURL(value);
            setPreviewUrl(objectUrl);
            return () => URL.revokeObjectURL(objectUrl);
        }
    }, [value]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        onChange(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0] || null;
        if (file && file.type.startsWith('image/')) {
            onChange(file);
        }
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        onChange(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setPreviewUrl(null);
    };

    return (
        <div className={cn('space-y-2', className)}>
            {label && (
                <label className="text-sm leading-none font-medium">
                    {label}
                </label>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
            />

            {previewUrl ? (
                <div className="group relative overflow-hidden rounded-xl border bg-muted/20 p-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border bg-background sm:h-24 sm:w-24">
                            <img
                                src={previewUrl}
                                alt="Preview"
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                                {value instanceof File
                                    ? value.name
                                    : 'Selected image'}
                            </p>
                            {value instanceof File && (
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {(value.size / 1024).toFixed(1)} KB
                                </p>
                            )}
                            <div className="mt-2 flex items-center gap-2 sm:mt-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className="h-8 text-xs"
                                >
                                    Change image
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleRemove}
                                    className="h-8 text-xs text-destructive hover:text-destructive"
                                >
                                    <Trash2 className="mr-1 h-3.5 w-3.5" />{' '}
                                    Remove
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={cn(
                        'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors',
                        isDragging
                            ? 'border-primary bg-primary/5'
                            : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30',
                        error && 'border-destructive/60 bg-destructive/5',
                    )}
                >
                    <div className="mb-2 rounded-full bg-muted p-3 text-muted-foreground">
                        <Upload className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium">
                        Click to upload{' '}
                        <span className="font-normal text-muted-foreground">
                            or drag and drop
                        </span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {helperText}
                    </p>
                </div>
            )}

            {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
        </div>
    );
}
