import { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { adminApi } from '@/lib/api';
import { STORAGE_BUCKET } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { 
  Search, 
  Upload, 
  Check, 
  Loader2, 
  Image as ImageIcon,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MediaPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (urls: string[]) => void;
  multiple?: boolean;
  selectedUrls?: string[];
}

const MediaPicker = ({ 
  open, 
  onOpenChange, 
  onSelect, 
  multiple = true,
  selectedUrls = [] 
}: MediaPickerProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<string[]>(selectedUrls);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch media from junyang.media_assets via API
  const { data: mediaList, isLoading, refetch } = useQuery({
    queryKey: ['media-picker-assets'],
    queryFn: () => adminApi.getMedia(),
    enabled: open,
  });

  const mediaAssets = mediaList?.filter(
    (a) => a.media_type === 'image' && a.is_active
  );

  const filteredAssets = mediaAssets?.filter(asset =>
    asset.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleSelect = (url: string) => {
    if (multiple) {
      setSelected(prev => 
        prev.includes(url) 
          ? prev.filter(u => u !== url)
          : [...prev, url]
      );
    } else {
      setSelected([url]);
    }
  };

  const handleConfirm = () => {
    onSelect(selected);
    onOpenChange(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (const file of Array.from(files)) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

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

      toast.success(`已上傳 ${uploadedUrls.length} 張圖片`);
      
      // Add uploaded images to selection
      if (multiple) {
        setSelected(prev => [...prev, ...uploadedUrls]);
      } else if (uploadedUrls.length > 0) {
        setSelected([uploadedUrls[0]]);
      }
      
      refetch();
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

  const handleRemoveFromSelection = (url: string) => {
    setSelected(prev => prev.filter(u => u !== url));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>選擇圖片</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="library" className="flex-1 flex flex-col min-h-0">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="library">媒體庫</TabsTrigger>
            <TabsTrigger value="upload">上傳新圖</TabsTrigger>
          </TabsList>

          <TabsContent value="library" className="flex-1 flex flex-col min-h-0 mt-4">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="搜尋圖片..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <ScrollArea className="flex-1 min-h-[300px]">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : filteredAssets?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <ImageIcon className="w-12 h-12 mb-4 opacity-50" />
                  <p>媒體庫中沒有圖片</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                  {filteredAssets?.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => handleToggleSelect(asset.url)}
                      className={cn(
                        "relative aspect-square rounded-lg overflow-hidden border-2 transition-all",
                        selected.includes(asset.url)
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-transparent hover:border-muted-foreground/30"
                      )}
                    >
                      <img
                        src={asset.thumbnail_url || asset.url}
                        alt={asset.alt_text || asset.name}
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/placeholder.svg';
                        }}
                      />
                      {selected.includes(asset.url) && (
                        <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-4 h-4 text-primary-foreground" />
                          </div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="upload" className="flex-1 mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple={multiple}
              className="hidden"
              onChange={handleFileUpload}
            />
            <div 
              className="border-2 border-dashed rounded-lg p-12 text-center hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="w-12 h-12 animate-spin text-muted-foreground" />
                  <p className="text-muted-foreground">上傳中...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <Upload className="w-12 h-12 text-muted-foreground" />
                  <div>
                    <p className="font-medium">點擊或拖放圖片上傳</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      支援 JPG、PNG、WebP 格式
                    </p>
                  </div>
                  <Button variant="secondary" disabled={uploading}>
                    選擇圖片
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Selected images preview */}
        {selected.length > 0 && (
          <div className="border-t pt-4 mt-4">
            <p className="text-sm text-muted-foreground mb-2">
              已選擇 {selected.length} 張圖片
            </p>
            <div className="flex flex-wrap gap-2">
              {selected.map((url, index) => (
                <div 
                  key={index} 
                  className="relative w-16 h-16 rounded overflow-hidden group"
                >
                  <img
                    src={url}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/placeholder.svg';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveFromSelection(url)}
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleConfirm} disabled={selected.length === 0}>
            確認選擇
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MediaPicker;
