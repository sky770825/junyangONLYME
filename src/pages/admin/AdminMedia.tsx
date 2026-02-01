import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { 
  Loader2, 
  Upload, 
  Image as ImageIcon, 
  Video, 
  Trash2, 
  Link as LinkIcon,
  Copy,
  Check,
  Plus,
  Search
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { adminApi, type MediaAsset } from '@/lib/api';
import { STORAGE_BUCKET } from '@/lib/storage';

type MediaType = MediaAsset['media_type'];
type MediaSource = MediaAsset['source'];

const AdminMedia = () => {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | MediaType>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newAsset, setNewAsset] = useState({
    name: '',
    url: '',
    thumbnail_url: '',
    media_type: 'image' as MediaType,
    source: 'external' as MediaSource,
    platform: '',
    alt_text: '',
    aspect_ratio: '16:9',
  });

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getMedia();
      setAssets(data);
    } catch (error) {
      toast.error('載入媒體失敗');
      console.error(error);
      setAssets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || asset.media_type === filterType;
    return matchesSearch && matchesType;
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const isVideo = file.type.startsWith('video/');

    try {
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(fileName);

      await adminApi.createMedia({
        name: file.name,
        media_type: isVideo ? 'video' : 'image',
        source: 'upload',
        url: urlData.publicUrl,
        file_size: file.size,
      });

      toast.success('上傳成功');
      fetchAssets();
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

  const handleAddExternal = async () => {
    if (!newAsset.name || !newAsset.url) {
      toast.error('請填寫名稱與連結');
      return;
    }

    try {
      await adminApi.createMedia({
        name: newAsset.name,
        url: newAsset.url,
        thumbnail_url: newAsset.thumbnail_url || undefined,
        media_type: newAsset.media_type,
        source: 'external',
        platform: newAsset.platform || undefined,
        alt_text: newAsset.alt_text || undefined,
        aspect_ratio: newAsset.aspect_ratio || undefined,
      });
      toast.success('新增成功');
      setIsDialogOpen(false);
      setNewAsset({
        name: '',
        url: '',
        thumbnail_url: '',
        media_type: 'image',
        source: 'external',
        platform: '',
        alt_text: '',
        aspect_ratio: '16:9',
      });
      fetchAssets();
    } catch (error) {
      toast.error('新增失敗');
      console.error(error);
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    if (!confirm('確定要刪除此媒體嗎？')) return;

    try {
      if (asset.source === 'upload' && asset.url) {
        const pathMatch = asset.url.match(/\/storage\/v1\/object\/public\/media\/(.+)$/);
        const path = pathMatch ? pathMatch[1] : asset.url.split('/').pop();
        if (path) {
          await supabase.storage.from(STORAGE_BUCKET).remove([path]);
        }
      }
      await adminApi.deleteMedia(asset.id);
      toast.success('已刪除');
      fetchAssets();
    } catch (error) {
      toast.error('刪除失敗');
      console.error(error);
    }
  };

  const handleToggleActive = async (asset: MediaAsset) => {
    try {
      await adminApi.updateMedia(asset.id, { is_active: !asset.is_active });
      fetchAssets();
    } catch (error) {
      toast.error('更新失敗');
      console.error(error);
    }
  };

  const copyToClipboard = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">媒體庫</h1>
            <p className="text-muted-foreground">管理圖片與影片資源</p>
          </div>
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={handleFileUpload}
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 mr-2" />
              )}
              上傳檔案
            </Button>
            <Button onClick={() => setIsDialogOpen(true)}>
              <LinkIcon className="w-4 h-4 mr-2" />
              新增外連
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="搜尋媒體..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterType} onValueChange={(v) => setFilterType(v as any)}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="類型篩選" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="image">圖片</SelectItem>
              <SelectItem value="video">影片</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Media Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : filteredAssets.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <ImageIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground mb-4">尚無媒體檔案</p>
              <div className="flex justify-center gap-2">
                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="w-4 h-4 mr-2" />
                  上傳檔案
                </Button>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <LinkIcon className="w-4 h-4 mr-2" />
                  新增外連
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredAssets.map((asset) => (
              <Card 
                key={asset.id} 
                className={`overflow-hidden ${!asset.is_active ? 'opacity-60' : ''}`}
              >
                <div className="aspect-video relative bg-muted">
                  {asset.media_type === 'video' ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Video className="w-12 h-12 text-muted-foreground" />
                    </div>
                  ) : (
                    <img
                      src={asset.thumbnail_url || asset.url}
                      alt={asset.alt_text || asset.name}
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/placeholder.svg';
                      }}
                    />
                  )}
                  <Badge 
                    className="absolute top-2 left-2"
                    variant={asset.source === 'upload' ? 'default' : 'secondary'}
                  >
                    {asset.source === 'upload' ? '上傳' : '外連'}
                  </Badge>
                </div>
                <CardContent className="p-4">
                  <p className="font-medium truncate mb-2">{asset.name}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={asset.is_active}
                        onCheckedChange={() => handleToggleActive(asset)}
                      />
                      <span className="text-xs text-muted-foreground">
                        {asset.is_active ? '啟用' : '停用'}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => copyToClipboard(asset.url, asset.id)}
                      >
                        {copiedId === asset.id ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(asset)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Add External Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>新增外連媒體</DialogTitle>
              <DialogDescription>
                新增外部連結的圖片或影片
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>名稱 *</Label>
                <Input
                  value={newAsset.name}
                  onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                  placeholder="媒體名稱"
                />
              </div>

              <div className="space-y-2">
                <Label>類型</Label>
                <Select 
                  value={newAsset.media_type} 
                  onValueChange={(v) => setNewAsset({ ...newAsset, media_type: v as MediaType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">圖片</SelectItem>
                    <SelectItem value="video">影片</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>連結 *</Label>
                <Input
                  value={newAsset.url}
                  onChange={(e) => setNewAsset({ ...newAsset, url: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              {newAsset.media_type === 'video' && (
                <>
                  <div className="space-y-2">
                    <Label>封面圖連結</Label>
                    <Input
                      value={newAsset.thumbnail_url}
                      onChange={(e) => setNewAsset({ ...newAsset, thumbnail_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>平台</Label>
                    <Select 
                      value={newAsset.platform} 
                      onValueChange={(v) => setNewAsset({ ...newAsset, platform: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="選擇平台" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="youtube">YouTube</SelectItem>
                        <SelectItem value="tiktok">TikTok</SelectItem>
                        <SelectItem value="instagram">Instagram</SelectItem>
                        <SelectItem value="other">其他</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label>建議尺寸</Label>
                <Select 
                  value={newAsset.aspect_ratio} 
                  onValueChange={(v) => setNewAsset({ ...newAsset, aspect_ratio: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="16:9">16:9 (橫式)</SelectItem>
                    <SelectItem value="4:3">4:3 (傳統)</SelectItem>
                    <SelectItem value="1:1">1:1 (方形)</SelectItem>
                    <SelectItem value="9:16">9:16 (直式)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Alt 文字</Label>
                <Input
                  value={newAsset.alt_text}
                  onChange={(e) => setNewAsset({ ...newAsset, alt_text: e.target.value })}
                  placeholder="圖片描述（用於SEO和無障礙）"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleAddExternal}>
                <Plus className="w-4 h-4 mr-2" />
                新增
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminMedia;
