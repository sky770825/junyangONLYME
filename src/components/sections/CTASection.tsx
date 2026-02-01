import { useState } from 'react';
import { MessageCircle, Send, CheckCircle, Loader2 } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { submitContactInquiry } from '@/lib/api';
import { cn } from '@/lib/utils';

const CTASection = () => {
  const { ref, isVisible } = useScrollAnimation();
  const [formState, setFormState] = useState({
    name: '',
    phone: '',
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
        service_type: formState.service || undefined,
        message: formState.message || undefined,
      });
      if (res.ok) {
        setIsSubmitted(true);
        setFormState({ name: '', phone: '', service: '', message: '' });
        setTimeout(() => setIsSubmitted(false), 5000);
      } else {
        const err = await res.json().catch(() => ({}));
        setSubmitError(err.error || '送出失敗，請稍後再試');
      }
    } catch {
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
    <section 
      ref={ref} 
      className="py-20 bg-gradient-to-br from-background via-card to-background relative overflow-hidden"
    >
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div className={cn(
            'transition-all duration-700',
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          )}>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight">
              <span className="text-foreground">想賣更快？</span>
              <br />
              <span className="text-gradient">想買不踩雷？</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-lg">
              無論是賣屋、買房、還是想用短影音曝光你的物件，我們都能提供最專業的服務。現在就留下資料，讓專業顧問為你服務。
            </p>

            {/* Benefits */}
            <ul className="space-y-3 mb-8">
              {[
                '免費物件估價諮詢',
                '專業短影音行銷服務',
                '一對一購屋策略規劃',
                '稅務與貸款專業建議',
              ].map((benefit, index) => (
                <li key={index} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-foreground">{benefit}</span>
                </li>
              ))}
            </ul>

            {/* LINE CTA */}
            <a
              href="https://lin.ee/gINspHT"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center gap-3 text-lg px-8 py-4"
            >
              <MessageCircle className="w-6 h-6" />
              直接加 LINE 最快
            </a>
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
                  免費諮詢表單
                </h3>

                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                    您的姓名
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formState.name}
                    onChange={handleChange}
                    required
                    maxLength={50}
                    className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="請輸入姓名"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">
                    聯絡電話
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formState.phone}
                    onChange={handleChange}
                    required
                    maxLength={20}
                    className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="0928-776-755"
                  />
                </div>

                {/* Service */}
                <div>
                  <label htmlFor="service" className="block text-sm font-medium text-foreground mb-2">
                    諮詢需求
                  </label>
                  <select
                    id="service"
                    name="service"
                    value={formState.service}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  >
                    <option value="">請選擇服務項目</option>
                    <option value="valuation">免費估價</option>
                    <option value="sell">賣屋委託</option>
                    <option value="buy">買房諮詢</option>
                    <option value="video">短影音拍攝</option>
                    <option value="other">其他諮詢</option>
                  </select>
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                    留言（選填）
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formState.message}
                    onChange={handleChange}
                    rows={3}
                    maxLength={500}
                    className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                    placeholder="請簡述您的需求..."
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
  );
};

export default CTASection;
