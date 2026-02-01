import { useState } from 'react';
import Layout from '@/components/layout/Layout';
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle, Loader2, Clock } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { submitContactInquiry } from '@/lib/api';
import { cn } from '@/lib/utils';

const ContactPage = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { settings } = useSiteSettings();
  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    email: '',
    service: '',
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const res = await submitContactInquiry({
        name: formState.name,
        phone: formState.phone,
        email: formState.email || undefined,
        service_type: formState.service || undefined,
        message: formState.message || undefined,
      });
      if (res.ok) {
        setIsSubmitted(true);
        setFormState({ name: '', phone: '', email: '', service: '', message: '' });
        setTimeout(() => setIsSubmitted(false), 5000);
      } else {
        const err = await res.json().catch(() => ({}));
        setSubmitError(err.error || '送出失敗，請稍後再試');
      }
    } catch (err) {
      setSubmitError('送出失敗，請檢查網路連線');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormState((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-card to-background">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="text-gradient">聯絡諮詢</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            無論是買房、賣房還是短影音服務，歡迎隨時與我聯繫
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section ref={ref} className="py-20 bg-background" id="valuation">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Left: Contact Info */}
            <div className={cn(
              'space-y-8 transition-all duration-700',
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            )}>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-6">
                  聯絡資訊
                </h2>
                <div className="space-y-4">
                  {settings.contact_phone && (
                    <a 
                      href={`tel:${settings.contact_phone.replace(/\s/g, '')}`}
                      className="glass-card p-5 flex items-center gap-4 hover:border-primary/50 transition-colors"
                    >
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Phone className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">電話</div>
                        <div className="font-medium text-foreground">{settings.contact_phone}</div>
                      </div>
                    </a>
                  )}
                  {settings.contact_email && (
                    <a 
                      href={`mailto:${settings.contact_email}`}
                      className="glass-card p-5 flex items-center gap-4 hover:border-primary/50 transition-colors"
                    >
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Mail className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Email</div>
                        <div className="font-medium text-foreground">{settings.contact_email}</div>
                      </div>
                    </a>
                  )}
                  {(settings.service_area || settings.office_address) && (
                    <div className="glass-card p-5 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <MapPin className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">服務區域</div>
                        <div className="font-medium text-foreground">
                          {settings.service_area}
                          {settings.office_address && (
                            <span className="block mt-1 text-sm text-muted-foreground">{settings.office_address}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  {settings.service_area_detail && (
                    <div className="glass-card p-5">
                      <div className="text-sm text-muted-foreground mb-1">服務說明</div>
                      <p className="text-foreground leading-relaxed">{settings.service_area_detail}</p>
                    </div>
                  )}
                  {settings.business_hours && (
                    <div className="glass-card p-5 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Clock className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">服務時間</div>
                        <div className="font-medium text-foreground">{settings.business_hours}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* LINE CTA */}
              <div className="glass-card p-8 text-center">
                <MessageCircle className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-bold text-foreground mb-3">
                  LINE 諮詢最快速
                </h3>
                <p className="text-muted-foreground mb-6">
                  加入好友，即時回覆您的問題
                  {settings.line_official_id && (
                    <span className="block mt-2 text-sm">官方帳號 {settings.line_official_id}</span>
                  )}
                </p>
                <a
                  href={settings.line_url || 'https://lin.ee/gINspHT'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  加入 LINE 好友
                </a>
              </div>
            </div>

            {/* Right: Form */}
            <div className={cn(
              'glass-card p-8 transition-all duration-700',
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            )} style={{ transitionDelay: '0.2s' }}>
              {isSubmitted ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <CheckCircle className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-3">
                    感謝您的諮詢！
                  </h3>
                  <p className="text-muted-foreground">
                    我們將在 24 小時內與您聯繫
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <h3 className="text-xl font-bold text-foreground mb-6">
                    諮詢表單
                  </h3>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                        姓名 *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formState.name}
                        onChange={handleChange}
                        required
                        maxLength={50}
                        className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        placeholder="請輸入姓名"
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">
                        電話 *
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formState.phone}
                        onChange={handleChange}
                        required
                        maxLength={20}
                        className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        placeholder="0928-776-755"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                      Email（選填）
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formState.email}
                      onChange={handleChange}
                      maxLength={100}
                      className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="your@email.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="service" className="block text-sm font-medium text-foreground mb-2">
                      諮詢需求 *
                    </label>
                    <select
                      id="service"
                      name="service"
                      value={formState.service}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="">請選擇服務項目</option>
                      <option value="valuation">免費估價</option>
                      <option value="sell">賣屋委託</option>
                      <option value="buy">買房諮詢</option>
                      <option value="video">短影音拍攝</option>
                      <option value="marketing">行銷服務洽談</option>
                      <option value="other">其他諮詢</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                      詳細說明
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formState.message}
                      onChange={handleChange}
                      rows={4}
                      maxLength={1000}
                      className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                      placeholder="請簡述您的需求，例如：物件地址、預算範圍、時間規劃等..."
                    />
                  </div>

                  {submitError && (
                    <p className="text-destructive text-sm">{submitError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary w-full flex items-center justify-center gap-3 text-lg py-4 disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                    {isSubmitting ? '送出中...' : '送出諮詢'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ContactPage;
