import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { STORAGE_BUCKET } from '@/lib/storage';
import { adminApi } from '@/lib/api';
import { toast } from 'sonner';
import { 
  Plus, 
  X, 
  Image as ImageIcon,
  Upload,
  GripVertical,
  Loader2,
  Images
} from 'lucide-react';
import { cn } from '@/lib/utils';
import MediaPicker from './MediaPicker';

interface ListingImageManagerProps {
  images: string[];
  onChange: (images: string[]) => void;
  thumbnailUrl: string;
  onThumbnailChange: (url: string) => void;
}

const ListingImageManager = ({
  images,
  onChange,
  thumbnailUrl,
  onThumbnailChange,
}: ListingImageManagerProps) => {
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMediaSelect = (urls: string[]) => {
    const newImages = [...images, ...urls.filter(url => !images.includes(url))];
    onChange(newImages);
    
    // Auto-set first image as thumbnail if none set
    if (!thumbnailUrl && newImages.length > 0) {
      onThumbnailChange(newImages[0]);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (const file of Array.from(files)) {
        const fileExt = file.name.split('.').pop();
        const fileName = `listings/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(fileName);

        await adminApi.createMedia({
          name: file.name,
          media_type: 'image',
          source: 'upload',
          url: urlData.publicUrl,
          file_size: file.size,
        });

        uploadedUrls.push(urlData.publicUrl);
      }

      const newImages = [...images, ...uploadedUrls];
      onChange(newImages);

      if (!thumbnailUrl && newImages.length > 0) {
        onThumbnailChange(newImages[0]);
      }

      toast.success(`已上傳 ${uploadedUrls.length} 張圖片`);
    } catch (error) {
      console.error(error);
      toast.error('上傳失敗');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    const removedUrl = images[index];
    const newImages = images.filter((_, i) => i !== index);
    onChange(newImages);

    // Update thumbnail if removed image was the thumbnail
    if (removedUrl === thumbnailUrl) {
      onThumbnailChange(newImages[0] || '');
    }
  };

  const handleSetThumbnail = (url: string) => {
    onThumbnailChange(url);
    toast.success('已設為封面圖');
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newImages = [...images];
    const [draggedItem] = newImages.splice(draggedIndex, 1);
    newImages.splice(index, 0, draggedItem);
    onChange(newImages);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">物件圖片</label>
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileUpload}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 mr-2" />
            )}
            上傳圖片
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMediaPickerOpen(true)}
          >
            <Images className="w-4 h-4 mr-2" />
            從媒體庫選擇
          </Button>
        </div>
      </div>

      {images.length === 0 ? (
        <div 
          className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => setMediaPickerOpen(true)}
        >
          <ImageIcon className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-muted-foreground">點擊新增圖片</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {images.map((url, index) => (
            <div
              key={index}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={cn(
                "relative aspect-square rounded-lg overflow-hidden border group cursor-move",
                url === thumbnailUrl && "ring-2 ring-primary",
                draggedIndex === index && "opacity-50"
              )}
            >
              <img
                src={url}
                alt={`物件圖片 ${index + 1}`}
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/placeholder.svg';
                }}
              />

              {/* Drag handle */}
              <div className="absolute top-1 left-1 p-1 rounded bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVertical className="w-3 h-3" />
              </div>

              {/* Thumbnail badge */}
              {url === thumbnailUrl && (
                <div className="absolute top-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded text-xs bg-primary text-primary-foreground">
                  封面
                </div>
              )}

              {/* Action buttons */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                {url !== thumbnailUrl && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleSetThumbnail(url)}
                  >
                    設為封面
                  </Button>
                )}
              </div>

              {/* Remove button */}
              <button
                type="button"
                onClick={() => handleRemoveImage(index)}
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {/* Add more button */}
          <button
            type="button"
            onClick={() => setMediaPickerOpen(true)}
            className="aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors"
          >
            <Plus className="w-6 h-6 mb-1" />
            <span className="text-xs">新增</span>
          </button>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        提示：拖動圖片可調整順序，點擊可設為封面圖
      </p>

      <MediaPicker
        open={mediaPickerOpen}
        onOpenChange={setMediaPickerOpen}
        onSelect={handleMediaSelect}
        multiple={true}
        selectedUrls={images}
      />
    </div>
  );
};

export default ListingImageManager;
