<?php

namespace App\Services;

use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class FileUploadService
{
    /**
     * Upload a new file and optionally delete the old one safely.
     *
     * @param  UploadedFile|null  $file  The uploaded file instance ($request->file('thumbnail'))
     * @param  string  $folder  Target directory inside storage/app/public (e.g., 'products', 'shops')
     * @param  string|null  $oldPath  Existing file path to delete on update
     * @param  string|null  $protectedPath  A path that MUST NOT be deleted (e.g., catalog default thumbnail)
     * @param  string  $disk  Storage disk name (default: 'public')
     * @return string|null Stored relative file path or existing old path
     */
    public function uploadFile(
        ?UploadedFile $file,
        string $folder = 'uploads',
        ?string $oldPath = null,
        ?string $protectedPath = null,
        string $disk = 'public'
    ): ?string {

        if (! $file) {
            return $oldPath;
        }

        if ($oldPath && $oldPath !== $protectedPath) {
            $this->deleteFile($oldPath, $disk);
        }

        $extension = $file->getClientOriginalExtension();
        $filename = now()->format('Ymd').'_'.uniqid().'_'.Str::random(6).'.'.$extension;

        $storedPath = $file->storeAs($folder, $filename, $disk);

        return $storedPath !== false ? $storedPath : null;
    }

    /**
     * Delete a file safely from storage.
     */
    public function deleteFile(?string $path, ?string $protectedPath = null, string $disk = 'public'): bool
    {
        if (! $path || $path === $protectedPath) {
            return false;
        }

        if (Storage::disk($disk)->exists($path)) {
            return Storage::disk($disk)->delete($path);
        }

        return false;
    }

    /**
     * Get the full accessible URL of a stored file or return a fallback placeholder.
     *
     * @param  string|null  $path  Stored relative file path
     * @param  string  $disk  Storage disk name (default: 'public')
     * @param  string|null  $default  Custom fallback image path inside public folder
     * @return string Full URL to the file/image
     */
    public function getFile(
        ?string $path,
        string $disk = 'public',
        ?string $default = 'assets/images/placeholder.png'
    ): string {

        if ($path && filter_var($path, FILTER_VALIDATE_URL)) {
            return $path;
        }

        /** @var FilesystemAdapter $diskInstance */
        $diskInstance = Storage::disk($disk);

        if ($path && $diskInstance->exists($path)) {
            return $diskInstance->url($path);
        }

        if ($default && file_exists(public_path($default))) {
            return asset($default);
        }

        return 'https://placehold.co/600x400?text=No+Image';
    }
}
