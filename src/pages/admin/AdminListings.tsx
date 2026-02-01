import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import AdminLayout from '@/components/admin/AdminLayout';
import ListingImageManager from '@/components/admin/ListingImageManager';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Search, 
  Home, 
  MapPin,
  DollarSign,
  Loader2,
  Eye,
  EyeOff,
  Image as ImageIcon
} from 'lucide-react';
type Listing = Record<string, any>;
type ListingInsert = Record<string, any>;
type ListingUpdate = Record<string, any>;

const PROPERTY_TYPES = [
  { value: 'apartment', label: '公寓' },
  { value: 'house', label: '透天' },
  { value: 'condo', label: '大樓' },
  { value: 'studio', label: '套房' },
  { value: 'commercial', label: '商辦' },
  { value: 'land', label: '土地' },
];

const LAYOUTS = [
  { value: '1房', label: '1房' },
  { value: '2房', label: '2房' },
  { value: '3房', label: '3房' },
  { value: '4房', label: '4房' },
  { value: '5房以上', label: '5房以上' },
];

const AREAS = [
  { value: '信義區', label: '信義區' },
  { value: '大安區', label: '大安區' },
  { value: '中山區', label: '中山區' },
  { value: '松山區', label: '松山區' },
  { value: '內湖區', label: '內湖區' },
  { value: '南港區', label: '南港區' },
  { value: '士林區', label: '士林區' },
  { value: '北投區', label: '北投區' },
  { value: '中正區', label: '中正區' },
  { value: '萬華區', label: '萬華區' },
  { value: '文山區', label: '文山區' },
  { value: '大同區', label: '大同區' },
];

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 50) + '-' + Date.now().toString(36);
};

const AdminListings = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [formData, setFormData] = useState<Partial<ListingInsert>>({});

  // Fetch listings (junyang API)
  const { data: listings, isLoading } = useQuery({
    queryKey: ['admin-listings', 'junyang'],
    queryFn: adminApi.getListings,
  });

  // Create listing
  const createMutation = useMutation({
    mutationFn: async (data: ListingInsert) => {
      await adminApi.createListing({
        ...data,
        slug: data.slug || generateSlug(data.title || ''),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-listings', 'junyang'] });
      queryClient.invalidateQueries({ queryKey: ['junyang', 'listings'] });
      toast.success('房源已新增');
      setEditDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error('新增失敗：' + error.message);
    },
  });

  // Update listing
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ListingUpdate }) => {
      await adminApi.updateListing(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-listings', 'junyang'] });
      queryClient.invalidateQueries({ queryKey: ['junyang', 'listings'] });
      toast.success('房源已更新');
      setEditDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error('更新失敗：' + error.message);
    },
  });

  // Delete listing
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await adminApi.deleteListing(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-listings', 'junyang'] });
      queryClient.invalidateQueries({ queryKey: ['junyang', 'listings'] });
      toast.success('房源已刪除');
      setDeleteDialogOpen(false);
      setSelectedListing(null);
    },
    onError: (error) => {
      toast.error('刪除失敗：' + error.message);
    },
  });

  // Toggle active status
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      await adminApi.updateListing(id, { is_active });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-listings', 'junyang'] });
      queryClient.invalidateQueries({ queryKey: ['junyang', 'listings'] });
      toast.success('狀態已更新');
    },
    onError: (error) => {
      toast.error('更新失敗：' + error.message);
    },
  });

  const resetForm = () => {
    setFormData({});
    setSelectedListing(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setFormData({
      title: '',
      slug: '',
      description: '',
      price: null,
      size: null,
      layout: '',
      area: '',
      address: '',
      property_type: '',
      has_parking: false,
      highlight: '',
      thumbnail_url: '',
      detail_url: '',
      images: [],
      is_active: true,
    });
    setEditDialogOpen(true);
  };

  const openEditDialog = (listing: Listing) => {
    setSelectedListing(listing);
    setFormData({
      title: listing.title,
      slug: listing.slug,
      description: listing.description || '',
      price: listing.price,
      size: listing.size,
      layout: listing.layout || '',
      area: listing.area || '',
      address: listing.address || '',
      property_type: listing.property_type || '',
      has_parking: listing.has_parking,
      highlight: listing.highlight || '',
      thumbnail_url: listing.thumbnail_url || '',
      detail_url: listing.detail_url || '',
      images: listing.images || [],
      is_active: listing.is_active,
    });
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (listing: Listing) => {
    setSelectedListing(listing);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.title?.trim()) {
      toast.error('請輸入房源標題');
      return;
    }

    const slug = formData.slug || generateSlug(formData.title);
    const submitData = { ...formData, slug };

    if (selectedListing) {
      updateMutation.mutate({ id: selectedListing.id, data: submitData });
    } else {
      createMutation.mutate(submitData as ListingInsert);
    }
  };

  const handleDelete = () => {
    if (selectedListing) {
      deleteMutation.mutate(selectedListing.id);
    }
  };

  const filteredListings = listings?.filter(listing =>
    listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.area?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.address?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatPrice = (price: number | null) => {
    if (!price) return '-';
    if (price >= 10000) {
      return `${(price / 10000).toFixed(1)} 億`;
    }
    return `${price} 萬`;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">物件管理</h1>
            <p className="text-muted-foreground">管理所有房源物件</p>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus className="w-4 h-4 mr-2" />
            新增物件
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                總物件數
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{listings?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                上架中
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {listings?.filter(l => l.is_active).length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                已下架
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-muted-foreground">
                {listings?.filter(l => !l.is_active).length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                有車位
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {listings?.filter(l => l.has_parking).length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="搜尋物件標題、區域、地址..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredListings?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Home className="w-12 h-12 mb-4 opacity-50" />
                <p>尚無物件資料</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">縮圖</TableHead>
                    <TableHead>標題</TableHead>
                    <TableHead>區域</TableHead>
                    <TableHead>格局</TableHead>
                    <TableHead>總價</TableHead>
                    <TableHead>狀態</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredListings?.map((listing) => (
                    <TableRow key={listing.id}>
                      <TableCell>
                        {listing.thumbnail_url ? (
                          <img
                            src={listing.thumbnail_url}
                            alt={listing.title}
                            className="w-12 h-12 rounded object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded bg-muted flex items-center justify-center">
                            <ImageIcon className="w-5 h-5 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{listing.title}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {listing.address}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{listing.area || '-'}</Badge>
                      </TableCell>
                      <TableCell>{listing.layout || '-'}</TableCell>
                      <TableCell className="font-medium">
                        {formatPrice(listing.price ? Number(listing.price) : null)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={listing.is_active}
                            onCheckedChange={(checked) =>
                              toggleActiveMutation.mutate({ id: listing.id, is_active: checked })
                            }
                          />
                          <span className="text-sm">
                            {listing.is_active ? (
                              <span className="text-primary flex items-center gap-1">
                                <Eye className="w-3 h-3" /> 上架
                              </span>
                            ) : (
                              <span className="text-muted-foreground flex items-center gap-1">
                                <EyeOff className="w-3 h-3" /> 下架
                              </span>
                            )}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(listing)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(listing)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedListing ? '編輯物件' : '新增物件'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Basic Info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="title">物件標題 *</Label>
                <Input
                  id="title"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="例：信義區精品三房"
                />
              </div>

              <div>
                <Label htmlFor="property_type">物件類型</Label>
                <Select
                  value={formData.property_type || ''}
                  onValueChange={(value) => setFormData({ ...formData, property_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="選擇類型" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROPERTY_TYPES.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="layout">格局</Label>
                <Select
                  value={formData.layout || ''}
                  onValueChange={(value) => setFormData({ ...formData, layout: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="選擇格局" />
                  </SelectTrigger>
                  <SelectContent>
                    {LAYOUTS.map(layout => (
                      <SelectItem key={layout.value} value={layout.value}>
                        {layout.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="area">區域</Label>
                <Select
                  value={formData.area || ''}
                  onValueChange={(value) => setFormData({ ...formData, area: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="選擇區域" />
                  </SelectTrigger>
                  <SelectContent>
                    {AREAS.map(area => (
                      <SelectItem key={area.value} value={area.value}>
                        {area.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="address">地址</Label>
                <Input
                  id="address"
                  value={formData.address || ''}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="詳細地址"
                />
              </div>

              <div>
                <Label htmlFor="price">總價（萬元）</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price || ''}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value ? Number(e.target.value) : null })}
                  placeholder="例：2980"
                />
              </div>

              <div>
                <Label htmlFor="size">坪數</Label>
                <Input
                  id="size"
                  type="number"
                  value={formData.size || ''}
                  onChange={(e) => setFormData({ ...formData, size: e.target.value ? Number(e.target.value) : null })}
                  placeholder="例：35.5"
                  step="0.1"
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="highlight">物件亮點</Label>
                <Input
                  id="highlight"
                  value={formData.highlight || ''}
                  onChange={(e) => setFormData({ ...formData, highlight: e.target.value })}
                  placeholder="例：近捷運、學區、公園"
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="detail_url">外部詳情頁網址（開新分頁）</Label>
                <Input
                  id="detail_url"
                  type="url"
                  value={formData.detail_url || ''}
                  onChange={(e) => setFormData({ ...formData, detail_url: e.target.value })}
                  placeholder="例：https://flyjung168.pages.dev/property-detail.html?number=TW00003"
                />
                <p className="text-xs text-muted-foreground mt-1">有填寫時，前台點擊物件會開新分頁前往此網址；留空則前往本站詳情頁</p>
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="description">物件描述</Label>
                <Textarea
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="詳細描述物件特色..."
                  rows={4}
                />
              </div>

              <div className="sm:col-span-2">
                <ListingImageManager
                  images={(formData.images as string[]) || []}
                  onChange={(images) => setFormData({ ...formData, images })}
                  thumbnailUrl={formData.thumbnail_url || ''}
                  onThumbnailChange={(url) => setFormData({ ...formData, thumbnail_url: url })}
                />
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  id="has_parking"
                  checked={formData.has_parking || false}
                  onCheckedChange={(checked) => setFormData({ ...formData, has_parking: checked })}
                />
                <Label htmlFor="has_parking">含車位</Label>
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  id="is_active"
                  checked={formData.is_active ?? true}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
                <Label htmlFor="is_active">立即上架</Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              取消
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {selectedListing ? '更新' : '新增'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確定要刪除此物件？</AlertDialogTitle>
            <AlertDialogDescription>
              將刪除「{selectedListing?.title}」，此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminListings;
