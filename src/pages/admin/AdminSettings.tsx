import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';

const SETTING_KEYS = {
  brand_name: 'brand_name',
  line_url: 'line_url',
  line_official_id: 'line_official_id',
  contact_phone: 'contact_phone',
  contact_email: 'contact_email',
  service_area: 'service_area',
  office_address: 'office_address',
  service_area_detail: 'service_area_detail',
  map_embed_url: 'map_embed_url',
  business_hours: 'business_hours',
  seo_title: 'seo_title',
  seo_description: 'seo_description',
} as const;

type Settings = Record<keyof typeof SETTING_KEYS, string>;

const defaultSettings: Settings = {
  brand_name: '蔡濬瑒｜房仲顧問',
  line_url: 'https://lin.ee/gINspHT',
  line_official_id: '@931aeinu',
  contact_phone: '0928-776-755',
  contact_email: 'liny14705@gmail.com',
  service_area: '楊梅區、埔心',
  office_address: '',
  service_area_detail: '',
  map_embed_url: '',
  business_hours: '',
  seo_title: '',
  seo_description: '',
};

const AdminSettings = () => {
  const [settings, setSettings] = useState<Settings>({ ...defaultSettings });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await adminApi.getSiteSettings();
        if (data && typeof data === 'object') {
          setSettings(prev => ({
            ...defaultSettings,
            ...prev,
            ...Object.fromEntries(
              Object.entries(data).filter(([k, v]) => SETTING_KEYS[k as keyof typeof SETTING_KEYS] !== undefined && typeof v === 'string')
            ) as Partial<Settings>,
          }));
        }
      } catch {
        toast.error('無法載入設定（請確認 API 連線）');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: Record<string, string> = { ...settings };
      await adminApi.updateSiteSettings(payload);
      toast.success('設定已儲存，前端將顯示最新內容');
    } catch {
      toast.error('儲存失敗（請確認 API 連線與 API Key）');
    } finally {
      setSaving(false);
    }
  };

  const update = (key: keyof Settings, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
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
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">站點設定</h1>
            <p className="text-muted-foreground">直接對應前端顯示的聯絡資訊、工作區與位置</p>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            儲存
          </Button>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">基本資訊</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>品牌名稱</Label>
              <Input value={settings.brand_name} onChange={(e) => update('brand_name', e.target.value)} placeholder="例：蔡濬瑒｜房仲顧問" />
            </div>
            <div className="space-y-2">
              <Label>LINE 連結</Label>
              <Input value={settings.line_url} onChange={(e) => update('line_url', e.target.value)} placeholder="https://lin.ee/..." />
            </div>
            <div className="space-y-2">
              <Label>LINE 官方帳號 ID（顯示用）</Label>
              <Input value={settings.line_official_id} onChange={(e) => update('line_official_id', e.target.value)} placeholder="例：@931aeinu" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>聯絡電話</Label>
                <Input value={settings.contact_phone} onChange={(e) => update('contact_phone', e.target.value)} placeholder="0928-776-755" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={settings.contact_email} onChange={(e) => update('contact_email', e.target.value)} placeholder="liny14705@gmail.com" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">工作區／位置資訊</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>服務區域（簡短）</Label>
              <Input value={settings.service_area} onChange={(e) => update('service_area', e.target.value)} placeholder="例：楊梅區、埔心" />
            </div>
            <div className="space-y-2">
              <Label>據點／辦公室地址</Label>
              <Input value={settings.office_address} onChange={(e) => update('office_address', e.target.value)} placeholder="例：桃園市楊梅區○○路○○號" />
            </div>
            <div className="space-y-2">
              <Label>服務區域說明（詳細）</Label>
              <Textarea value={settings.service_area_detail} onChange={(e) => update('service_area_detail', e.target.value)} placeholder="例：楊梅、埔心、龍潭、平鎮等桃園地區，提供買賣屋與諮詢服務" rows={3} />
            </div>
            <div className="space-y-2">
              <Label>地圖連結或嵌入網址</Label>
              <Input value={settings.map_embed_url} onChange={(e) => update('map_embed_url', e.target.value)} placeholder="Google 地圖連結或 iframe 網址" />
            </div>
            <div className="space-y-2">
              <Label>營業／服務時間（選填）</Label>
              <Input value={settings.business_hours} onChange={(e) => update('business_hours', e.target.value)} placeholder="例：週一至週五 09:00-18:00" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">SEO 預設值</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>預設標題</Label>
              <Input value={settings.seo_title} onChange={(e) => update('seo_title', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>預設描述</Label>
              <Input value={settings.seo_description} onChange={(e) => update('seo_description', e.target.value)} />
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
