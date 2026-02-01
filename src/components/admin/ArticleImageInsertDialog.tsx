import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Image as ImageIcon } from 'lucide-react';
import MediaPicker from './MediaPicker';

interface ArticleImageInsertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (url: string, alt?: string) => void;
}

export default function ArticleImageInsertDialog({
  open,
  onOpenChange,
  onInsert,
}: ArticleImageInsertDialogProps) {
  const [urlInput, setUrlInput] = useState('');
  const [altInput, setAltInput] = useState('');
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const handleInsertFromUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
      onInsert(trimmed, altInput.trim() || undefined);
      setUrlInput('');
      setAltInput('');
      onOpenChange(false);
    } catch {
      // invalid URL
    }
  };

  const handleSelectFromLibrary = (urls: string[]) => {
    if (urls.length > 0) {
      onInsert(urls[0], altInput.trim() || undefined);
      setAltInput('');
      setMediaPickerOpen(false);
      onOpenChange(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>插入圖片</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="library" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="library">媒體庫</TabsTrigger>
              <TabsTrigger value="url">輸入網址</TabsTrigger>
            </TabsList>
            <TabsContent value="library" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>圖片說明 (alt，選填)</Label>
                <Input
                  value={altInput}
                  onChange={(e) => setAltInput(e.target.value)}
                  placeholder="說明文字"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => setMediaPickerOpen(true)}
              >
                <ImageIcon className="w-4 h-4 mr-2" />
                從媒體庫選擇圖片
              </Button>
              <p className="text-sm text-muted-foreground">
                選擇一張圖片後按「確認選擇」即可插入
              </p>
            </TabsContent>
            <TabsContent value="url" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>圖片網址 *</Label>
                <Input
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label>圖片說明 (alt，選填)</Label>
                <Input
                  value={altInput}
                  onChange={(e) => setAltInput(e.target.value)}
                  placeholder="說明文字"
                />
              </div>
              <DialogFooter>
                <Button
                  onClick={handleInsertFromUrl}
                  disabled={!urlInput.trim()}
                >
                  插入
                </Button>
              </DialogFooter>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
      <MediaPicker
        open={mediaPickerOpen}
        onOpenChange={setMediaPickerOpen}
        onSelect={handleSelectFromLibrary}
        multiple={false}
      />
    </>
  );
}
