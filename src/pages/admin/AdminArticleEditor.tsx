import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { 
  Loader2, 
  Save, 
  ArrowLeft,
  Eye,
  Image as ImageIcon,
  X
} from 'lucide-react';
import ArticleEditor from '@/components/admin/ArticleEditor';
import MediaPicker from '@/components/admin/MediaPicker';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
type ArticleStatus = 'draft' | 'scheduled' | 'published';

interface ArticleForm {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  category: string;
  tags: string[];
  status: ArticleStatus;
  scheduled_at: Date | null;
  seo_title: string;
  seo_description: string;
  read_time: number;
}

const defaultCategories = ['房地合一稅', '貸款', '過戶費用', '市場分析', '節稅', '新青安'];

const AdminArticleEditor = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isNew = id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [coverMediaPickerOpen, setCoverMediaPickerOpen] = useState(false);

  const [form, setForm] = useState<ArticleForm>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    cover_image_url: '',
    category: '',
    tags: [],
    status: 'draft',
    scheduled_at: null,
    seo_title: '',
    seo_description: '',
    read_time: 5,
  });

  useEffect(() => {
    if (!isNew && id) {
      fetchArticle(id);
    }
  }, [id, isNew]);

  const fetchArticle = async (articleId: string) => {
    try {
      const data = await adminApi.getArticle(articleId);
      if (!data) {
        toast.error('找不到文章');
        navigate('/admin/articles');
        return;
      }

      setForm({
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt || '',
      content: data.content || '',
      cover_image_url: data.cover_image_url || '',
      category: data.category || '',
      tags: data.tags || [],
      status: data.status,
      scheduled_at: data.scheduled_at ? new Date(data.scheduled_at) : null,
      seo_title: data.seo_title || '',
      seo_description: data.seo_description || '',
      read_time: data.read_time || 5,
    });
    } catch {
      toast.error('載入失敗');
      navigate('/admin/articles');
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 100);
  };

  const handleTitleChange = (title: string) => {
    setForm(prev => ({
      ...prev,
      title,
      slug: prev.slug || generateSlug(title),
    }));
  };

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const handleSave = async (publishNow = false) => {
    if (!form.title.trim()) {
      toast.error('請填寫標題');
      return;
    }

    if (!form.slug.trim()) {
      toast.error('請填寫 Slug');
      return;
    }

    setSaving(true);

    const articleData = {
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt || null,
      content: form.content || null,
      cover_image_url: form.cover_image_url || null,
      category: form.category || null,
      tags: form.tags.length > 0 ? form.tags : [],
      status: publishNow ? 'published' : form.status,
      scheduled_at: form.status === 'scheduled' ? form.scheduled_at?.toISOString() : null,
      published_at: publishNow ? new Date().toISOString() : null,
      read_time: form.read_time,
      author_name: user?.user_metadata?.full_name || null,
    };

    try {
      if (isNew) {
        await adminApi.createArticle(articleData);
        toast.success('文章已建立');
      } else {
        await adminApi.updateArticle(id!, articleData);
        toast.success('文章已更新');
      }

      navigate('/admin/articles');
    } catch (error) {
      console.error(error);
      toast.error('儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin/articles')}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">
                {isNew ? '新增文章' : '編輯文章'}
              </h1>
            </div>
          </div>
          <div className="flex gap-2">
            {!isNew && (
              <Button variant="outline" asChild>
                <a href={`/articles/${form.slug}`} target="_blank">
                  <Eye className="w-4 h-4 mr-2" />
                  預覽
                </a>
              </Button>
            )}
            <Button variant="outline" onClick={() => handleSave(false)} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              儲存草稿
            </Button>
            <Button onClick={() => handleSave(true)} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              發布
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label>標題 *</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="文章標題"
                    className="text-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Slug *</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">/articles/</span>
                    <Input
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      placeholder="article-slug"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>摘要</Label>
                  <Textarea
                    value={form.excerpt}
                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                    placeholder="文章摘要（顯示於列表頁）"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>內容</Label>
                  <ArticleEditor
                    key={id ?? 'new'}
                    value={form.content}
                    onChange={(html) => setForm(prev => ({ ...prev, content: html }))}
                    placeholder="撰寫文章內容..."
                  />
                </div>
              </CardContent>
            </Card>

            {/* SEO */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">SEO 設定</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>SEO 標題</Label>
                  <Input
                    value={form.seo_title}
                    onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                    placeholder={form.title || 'SEO 標題（留空則使用文章標題）'}
                  />
                  <p className="text-xs text-muted-foreground">
                    {(form.seo_title || form.title).length}/60 字元
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>SEO 描述</Label>
                  <Textarea
                    value={form.seo_description}
                    onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                    placeholder={form.excerpt || 'SEO 描述（留空則使用文章摘要）'}
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">
                    {(form.seo_description || form.excerpt).length}/160 字元
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">發布狀態</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select 
                  value={form.status} 
                  onValueChange={(v) => setForm({ ...form, status: v as ArticleStatus })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">草稿</SelectItem>
                    <SelectItem value="scheduled">排程發布</SelectItem>
                    <SelectItem value="published">已發布</SelectItem>
                  </SelectContent>
                </Select>

                {form.status === 'scheduled' && (
                  <div className="space-y-2">
                    <Label>排程時間</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !form.scheduled_at && 'text-muted-foreground'
                          )}
                        >
                          {form.scheduled_at 
                            ? format(form.scheduled_at, 'PPP', { locale: zhTW })
                            : '選擇日期'
                          }
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={form.scheduled_at || undefined}
                          onSelect={(date) => setForm({ ...form, scheduled_at: date || null })}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>閱讀時間（分鐘）</Label>
                  <Input
                    type="number"
                    min={1}
                    value={form.read_time}
                    onChange={(e) => setForm({ ...form, read_time: parseInt(e.target.value) || 5 })}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Category */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">分類</CardTitle>
              </CardHeader>
              <CardContent>
                <Select 
                  value={form.category} 
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="選擇分類" />
                  </SelectTrigger>
                  <SelectContent>
                    {defaultCategories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">標籤</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="新增標籤"
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  />
                  <Button type="button" variant="outline" onClick={addTag}>
                    新增
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button onClick={() => removeTag(tag)}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Cover Image */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">封面圖片</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => setCoverMediaPickerOpen(true)}
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  從媒體庫選擇
                </Button>
                <div className="relative">
                  <span className="text-xs text-muted-foreground">或輸入圖片網址</span>
                  <Input
                    value={form.cover_image_url}
                    onChange={(e) => setForm({ ...form, cover_image_url: e.target.value })}
                    placeholder="https://..."
                    className="mt-1"
                  />
                </div>
                {form.cover_image_url && (
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                    <img
                      src={form.cover_image_url}
                      alt="Cover"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/placeholder.svg';
                      }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
            <MediaPicker
              open={coverMediaPickerOpen}
              onOpenChange={setCoverMediaPickerOpen}
              onSelect={(urls) => {
                if (urls.length > 0) {
                  setForm(prev => ({ ...prev, cover_image_url: urls[0] }));
                  setCoverMediaPickerOpen(false);
                }
              }}
              multiple={false}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminArticleEditor;
