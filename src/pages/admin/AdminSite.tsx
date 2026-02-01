import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, Save, Plus, Eye, Search, X } from 'lucide-react';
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
import { useAdminSiteSections, SiteSection } from '@/hooks/useSiteSection';
import SortableSectionList from '@/components/admin/SortableSectionList';
import FeaturedListingsEditor from '@/components/admin/FeaturedListingsEditor';

const PAGE_OPTIONS = [
  { value: 'all', label: '全部頁面' },
  { value: 'global', label: 'Global（全站共用）' },
  { value: 'home', label: '首頁 (Home)' },
  { value: 'articles', label: '文章列表 (Articles)' },
  { value: 'article', label: '文章詳情 (Article Detail)' },
  { value: 'listings', label: '物件列表 (Listings)' },
  { value: 'listing', label: '物件詳情 (Listing Detail)' },
  { value: 'works', label: '作品集 (Works)' },
  { value: 'services', label: '服務頁 (Services)' },
  { value: 'about', label: '關於頁 (About)' },
  { value: 'contact', label: '聯絡頁 (Contact)' },
];

const AdminSite = () => {
  const [selectedPage, setSelectedPage] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingSection, setEditingSection] = useState<SiteSection | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);

  const { data: sections = [], isLoading, refetch } = useAdminSiteSections(selectedPage);

  // Filter sections by search query
  const filteredSections = sections.filter(s => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      s.section_key.toLowerCase().includes(query) ||
      s.title?.toLowerCase().includes(query) ||
      s.subtitle?.toLowerCase().includes(query) ||
      s.page.toLowerCase().includes(query)
    );
  });

  // Group sections by page
  const groupedSections = filteredSections.reduce((acc, section) => {
    if (!acc[section.page]) {
      acc[section.page] = [];
    }
    acc[section.page].push(section);
    return acc;
  }, {} as Record<string, SiteSection[]>);

  const handleSave = async (section: SiteSection) => {
    if (jsonError) {
      toast.error('請修正 JSON 格式錯誤');
      return;
    }

    setSaving(true);
    
    const payload = {
      page: section.page,
      section_key: section.section_key,
      title: section.title || null,
      subtitle: section.subtitle || null,
      body: section.body || null,
      cta_text: section.cta_text || null,
      cta_link: section.cta_link || null,
      data: section.data || {},
      sort_order: section.sort_order,
      is_active: section.is_active,
      updated_at: new Date().toISOString(),
    };

    let error;
    if (section.id) {
      const result = await supabase
        .from('site_sections')
        .update(payload)
        .eq('id', section.id);
      error = result.error;
    } else {
      const result = await supabase
        .from('site_sections')
        .insert(payload);
      error = result.error;
    }

    if (error) {
      toast.error('儲存失敗：' + error.message);
      console.error(error);
    } else {
      toast.success('儲存成功');
      refetch();
      setIsDialogOpen(false);
      setEditingSection(null);
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此區塊嗎？此操作無法復原。')) return;

    const { error } = await supabase
      .from('site_sections')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('刪除失敗');
    } else {
      toast.success('已刪除');
      refetch();
    }
  };

  const handleToggleActive = async (section: SiteSection) => {
    const { error } = await supabase
      .from('site_sections')
      .update({ is_active: !section.is_active })
      .eq('id', section.id);

    if (error) {
      toast.error('更新失敗');
    } else {
      refetch();
    }
  };

  const openNewSectionDialog = () => {
    setEditingSection({
      id: '',
      page: selectedPage === 'all' ? 'home' : selectedPage,
      section_key: '',
      title: '',
      subtitle: '',
      body: '',
      cta_text: '',
      cta_link: '',
      data: {},
      sort_order: sections.length,
      is_active: true,
    });
    setJsonError(null);
    setPreviewMode(false);
    setIsDialogOpen(true);
  };

  const openEditDialog = (section: SiteSection) => {
    setEditingSection({ ...section });
    setJsonError(null);
    setPreviewMode(false);
    setIsDialogOpen(true);
  };

  const handleJsonChange = (value: string) => {
    try {
      const parsed = JSON.parse(value);
      setEditingSection(prev => prev ? { ...prev, data: parsed } : null);
      setJsonError(null);
    } catch (e) {
      setJsonError('JSON 格式錯誤');
    }
  };

  const getPageLabel = (page: string) => {
    return PAGE_OPTIONS.find(p => p.value === page)?.label || page;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">站台內容管理</h1>
              <p className="text-muted-foreground">管理網站各頁面的文字、標題與區塊設定</p>
            </div>
            <Button onClick={openNewSectionDialog}>
              <Plus className="w-4 h-4 mr-2" />
              新增區塊
            </Button>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={selectedPage} onValueChange={setSelectedPage}>
              <SelectTrigger className="w-full sm:w-[240px]">
                <SelectValue placeholder="選擇頁面" />
              </SelectTrigger>
              <SelectContent>
                {PAGE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="搜尋 section_key 或標題..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : filteredSections.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">
                {searchQuery ? '找不到符合的區塊' : '此頁面尚無區塊'}
              </p>
              <Button onClick={openNewSectionDialog}>
                <Plus className="w-4 h-4 mr-2" />
                新增第一個區塊
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedSections).map(([page, pageSections]) => (
              <div key={page} className="space-y-3">
                {selectedPage === 'all' && (
                  <h2 className="text-lg font-semibold text-muted-foreground border-b pb-2">
                    {getPageLabel(page)}
                  </h2>
                )}
                <SortableSectionList
                  sections={pageSections}
                  onEdit={openEditDialog}
                  onDelete={handleDelete}
                  onToggleActive={handleToggleActive}
                  onReorder={refetch}
                />
              </div>
            ))}
          </div>
        )}

        {/* Edit/Create Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle>
                    {editingSection?.id ? '編輯區塊' : '新增區塊'}
                  </DialogTitle>
                  <DialogDescription>
                    設定區塊的內容與顯示方式
                  </DialogDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={previewMode ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewMode(!previewMode)}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    {previewMode ? '編輯模式' : '預覽模式'}
                  </Button>
                </div>
              </div>
            </DialogHeader>

            {editingSection && (
              <>
                {previewMode ? (
                  <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                    <h3 className="text-sm font-medium text-muted-foreground">預覽</h3>
                    <div className="bg-background rounded-lg p-6 space-y-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono">
                          {editingSection.page}.{editingSection.section_key}
                        </Badge>
                      </div>
                      {editingSection.title && (
                        <h2 className="text-2xl font-bold">{editingSection.title}</h2>
                      )}
                      {editingSection.subtitle && (
                        <p className="text-lg text-muted-foreground">{editingSection.subtitle}</p>
                      )}
                      {editingSection.body && (
                        <p className="text-base">{editingSection.body}</p>
                      )}
                      {editingSection.cta_text && (
                        <Button className="mt-4">
                          {editingSection.cta_text}
                        </Button>
                      )}
                      {editingSection.data && Object.keys(editingSection.data).length > 0 && (
                        <div className="mt-4 p-3 bg-muted rounded text-sm">
                          <p className="font-medium mb-2">額外資料 (data):</p>
                          <pre className="text-xs overflow-auto">
                            {JSON.stringify(editingSection.data, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>頁面 (page)</Label>
                        <Select
                          value={editingSection.page}
                          onValueChange={(value) => setEditingSection({
                            ...editingSection,
                            page: value
                          })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {PAGE_OPTIONS.filter(p => p.value !== 'all').map(option => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>區塊識別碼 (section_key)</Label>
                        <Input
                          value={editingSection.section_key}
                          onChange={(e) => setEditingSection({
                            ...editingSection,
                            section_key: e.target.value
                          })}
                          placeholder="hero.main, services.preview..."
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>排序順序</Label>
                        <Input
                          type="number"
                          value={editingSection.sort_order}
                          onChange={(e) => setEditingSection({
                            ...editingSection,
                            sort_order: parseInt(e.target.value) || 0
                          })}
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-8">
                        <Switch
                          id="is_active"
                          checked={editingSection.is_active}
                          onCheckedChange={(checked) => setEditingSection({
                            ...editingSection,
                            is_active: checked
                          })}
                        />
                        <Label htmlFor="is_active">啟用此區塊</Label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>標題 (title)</Label>
                      <Input
                        value={editingSection.title || ''}
                        onChange={(e) => setEditingSection({
                          ...editingSection,
                          title: e.target.value
                        })}
                        placeholder="區塊主標題"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>副標題 (subtitle)</Label>
                      <Input
                        value={editingSection.subtitle || ''}
                        onChange={(e) => setEditingSection({
                          ...editingSection,
                          subtitle: e.target.value
                        })}
                        placeholder="區塊副標題"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>內文 (body)</Label>
                      <Textarea
                        value={editingSection.body || ''}
                        onChange={(e) => setEditingSection({
                          ...editingSection,
                          body: e.target.value
                        })}
                        placeholder="區塊內容描述..."
                        rows={3}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>CTA 按鈕文字</Label>
                        <Input
                          value={editingSection.cta_text || ''}
                          onChange={(e) => setEditingSection({
                            ...editingSection,
                            cta_text: e.target.value
                          })}
                          placeholder="立即諮詢"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>CTA 連結</Label>
                        <Input
                          value={editingSection.cta_link || ''}
                          onChange={(e) => setEditingSection({
                            ...editingSection,
                            cta_link: e.target.value
                          })}
                          placeholder="/contact 或 https://..."
                        />
                      </div>
                    </div>

                    {editingSection.page === 'home' && editingSection.section_key === 'listings_preview' ? (
                      <div className="space-y-2">
                        <Label>物件精選設定</Label>
                        <FeaturedListingsEditor
                          value={(editingSection.data as { featured_listing_slugs?: string[] }) || {}}
                          onChange={(data) => setEditingSection({
                            ...editingSection,
                            data: data as Record<string, unknown>,
                          })}
                        />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label className="flex items-center justify-between">
                          <span>額外資料 (data - JSON 格式)</span>
                          {jsonError && (
                            <span className="text-destructive text-xs">{jsonError}</span>
                          )}
                        </Label>
                        <Textarea
                          value={JSON.stringify(editingSection.data || {}, null, 2)}
                          onChange={(e) => handleJsonChange(e.target.value)}
                          placeholder='{"key": "value", "items": []}'
                          rows={6}
                          className={`font-mono text-sm ${jsonError ? 'border-destructive' : ''}`}
                        />
                        <p className="text-xs text-muted-foreground">
                          用於儲存區塊特定的設定，如 tags、metrics、faqs 等結構化資料
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                取消
              </Button>
              <Button 
                onClick={() => editingSection && handleSave(editingSection)}
                disabled={saving || !!jsonError}
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    儲存中...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    儲存
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminSite;
