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

function parseVideoUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase();
    // YouTube: watch?v=ID, youtu.be/ID
    if (host.includes('youtube.com') && url.searchParams.has('v')) {
      return `https://www.youtube.com/embed/${url.searchParams.get('v')}`;
    }
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    // Vimeo: vimeo.com/ID
    if (host === 'vimeo.com') {
      const id = url.pathname.slice(1).split('/')[0];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    // invalid URL
  }
  return null;
}

interface ArticleVideoInsertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (embedUrl: string) => void;
}

export default function ArticleVideoInsertDialog({
  open,
  onOpenChange,
  onInsert,
}: ArticleVideoInsertDialogProps) {
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState('');

  const handleInsert = () => {
    setError('');
    const embedUrl = parseVideoUrl(urlInput);
    if (!embedUrl) {
      setError('請輸入有效的 YouTube 或 Vimeo 連結');
      return;
    }
    onInsert(embedUrl);
    setUrlInput('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>插入影片</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>YouTube 或 Vimeo 連結</Label>
            <Input
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setError('');
              }}
              placeholder="https://www.youtube.com/watch?v=... 或 https://vimeo.com/..."
            />
          </div>
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          <p className="text-xs text-muted-foreground">
            支援 YouTube（watch 或 youtu.be）與 Vimeo 連結
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleInsert} disabled={!urlInput.trim()}>
            插入
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
