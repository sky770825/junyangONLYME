import Layout from '@/components/layout/Layout';
import { Video, FileText, Zap, TrendingUp, CheckCircle, ArrowRight } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

const services = [
  {
    id: 'video-production',
    icon: Video,
    title: '短影音拍攝製作',
    description: '專業團隊從腳本企劃、實景拍攝到精緻剪輯，打造吸睛的房產短影音內容',
    features: [
      '腳本企劃與創意發想',
      '專業設備實景拍攝',
      '精緻後製剪輯',
      '字幕配樂優化',
      '多平台格式輸出',
    ],
  },
  {
    id: 'content-strategy',
    icon: FileText,
    title: '內容策略規劃',
    description: '根據物件特色與目標客群，制定最佳的內容行銷策略',
    features: [
      '物件賣點分析',
      '目標受眾定位',
      '內容主題規劃',
      '發布時程安排',
      '數據追蹤優化',
    ],
  },
  {
    id: 'ad-placement',
    icon: Zap,
    title: '廣告投放引流',
    description: '精準廣告投放，讓你的物件被對的人看見，大幅提升詢問率',
    features: [
      'Meta/IG 廣告投放',
      'TikTok 推廣服務',
      'YouTube 影片推廣',
      '受眾精準定位',
      'ROI 數據分析',
    ],
  },
  {
    id: 'account-management',
    icon: TrendingUp,
    title: '社群帳號代操',
    description: '沒時間經營社群？我們幫你從 0 到 1 建立個人品牌',
    features: [
      '帳號定位規劃',
      '內容持續產出',
      '互動經營管理',
      '粉絲成長策略',
      '月度成效報告',
    ],
  },
];

const ServicesPage = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <Layout>
      {/* Hero */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-card to-background">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="text-gradient">行銷服務</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            用短影音讓你的物件被更多人看見，用專業服務幫你成交更快
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section ref={ref} className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            {services.map((service, index) => (
              <div
                key={service.id}
                className={cn(
                  'glass-card p-8 card-hover transition-all duration-700',
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                )}
                style={{ transitionDelay: `${index * 0.1}s` }}
              >
                {/* Icon */}
                <div className="w-16 h-16 mb-6 rounded-xl bg-primary/10 flex items-center justify-center">
                  <service.icon className="w-8 h-8 text-primary" />
                </div>

                {/* Content */}
                <h2 className="text-2xl font-bold text-foreground mb-4">
                  {service.title}
                </h2>
                <p className="text-muted-foreground mb-6">
                  {service.description}
                </p>

                {/* Features */}
                <ul className="space-y-3">
                  {service.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-16">
            <h3 className="text-2xl font-bold text-foreground mb-4">
              想了解更多服務細節？
            </h3>
            <p className="text-muted-foreground mb-8">
              立即聯繫我們，免費諮詢您的行銷需求
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/contact" className="btn-primary flex items-center justify-center gap-2">
                立即諮詢
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/works" className="btn-secondary flex items-center justify-center gap-2">
                查看作品案例
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ServicesPage;
