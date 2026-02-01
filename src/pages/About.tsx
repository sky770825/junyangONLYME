import Layout from '@/components/layout/Layout';
import { Award, Users, Briefcase, HelpCircle, CheckCircle, ArrowRight, MessageCircle } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

const certifications = [
  '不動產經紀人證照',
  '建築物室內裝修工程管理證照',
  '房地產投資分析師認證',
];

const processSteps = [
  { step: '01', title: '初步諮詢', desc: '了解您的需求與目標' },
  { step: '02', title: '市場分析', desc: '評估區域行情與趨勢' },
  { step: '03', title: '策略制定', desc: '規劃最佳買賣策略' },
  { step: '04', title: '執行服務', desc: '專業執行與持續溝通' },
  { step: '05', title: '成交交屋', desc: '協助完成所有流程' },
];

const faqs = [
  {
    q: '賣房需要準備什麼資料？',
    a: '需準備房屋權狀、身分證、印章等基本文件。建議先預約免費諮詢，我們會詳細說明完整流程。',
  },
  {
    q: '短影音拍攝費用怎麼算？',
    a: '費用依據拍攝內容與長度而定，委託賣屋客戶享有專屬優惠。歡迎來電或 LINE 詢問報價。',
  },
  {
    q: '估價服務真的免費嗎？',
    a: '是的！我們提供完全免費的物件估價服務，無任何隱藏費用或義務。',
  },
  {
    q: '你們服務範圍包含哪些區域？',
    a: '我們專精楊梅、埔心區域，對當地市場有深入了解。其他區域也歡迎諮詢。',
  },
];

const AboutPage = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <Layout>
      {/* Hero */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-card to-background">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="text-gradient">關於我</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            專注楊梅・埔心房產服務，用內容與專業幫助每一位客戶
          </p>
        </div>
      </section>

      {/* About Content */}
      <section ref={ref} className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Left: Profile */}
            <div className={cn(
              'space-y-8 transition-all duration-700',
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            )}>
              {/* Profile Card */}
              <div className="glass-card p-8">
                <div className="flex items-center gap-6 mb-6">
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-3xl font-bold text-gradient">蔡</span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">蔡濬瑒</h2>
                    <p className="text-muted-foreground">房仲顧問 / 短影音行銷專家</p>
                  </div>
                </div>
                <p className="text-foreground leading-relaxed">
                  深耕楊梅、埔心地區多年，我相信好的房仲不只是促成交易，更是幫助客戶做出人生重要決策的夥伴。我結合短影音行銷與專業房產知識，讓每個物件都能獲得最大曝光，讓每位客戶都能做出最好的選擇。
                </p>
              </div>

              {/* Certifications */}
              <div className="glass-card p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Award className="w-6 h-6 text-primary" />
                  <h3 className="text-xl font-bold text-foreground">專業證照</h3>
                </div>
                <ul className="space-y-3">
                  {certifications.map((cert, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-foreground">{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right: Process */}
            <div className={cn(
              'space-y-8 transition-all duration-700',
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            )} style={{ transitionDelay: '0.2s' }}>
              {/* Service Process */}
              <div className="glass-card p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Briefcase className="w-6 h-6 text-primary" />
                  <h3 className="text-xl font-bold text-foreground">服務流程</h3>
                </div>
                <div className="space-y-4">
                  {processSteps.map((step, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex-none w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-bold text-primary">{step.step}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-foreground">{step.title}</h4>
                        <p className="text-sm text-muted-foreground">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Resources */}
              <div className="glass-card p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Users className="w-6 h-6 text-primary" />
                  <h3 className="text-xl font-bold text-foreground">合作資源</h3>
                </div>
                <ul className="space-y-2 text-foreground">
                  <li>• 專業影片拍攝團隊</li>
                  <li>• 配合代書事務所</li>
                  <li>• 銀行貸款專員</li>
                  <li>• 室內設計師</li>
                  <li>• 搬家清潔公司</li>
                </ul>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div className={cn(
            'mt-16 transition-all duration-700',
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          )} style={{ transitionDelay: '0.4s' }}>
            <div className="flex items-center gap-3 mb-8">
              <HelpCircle className="w-6 h-6 text-primary" />
              <h3 className="text-2xl font-bold text-foreground">常見問題</h3>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {faqs.map((faq, index) => (
                <div key={index} className="glass-card p-6">
                  <h4 className="font-bold text-foreground mb-3">{faq.q}</h4>
                  <p className="text-muted-foreground text-sm">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-16">
            <h3 className="text-2xl font-bold text-foreground mb-4">
              想更了解我的服務？
            </h3>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a
                href="https://lin.ee/gINspHT"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                加 LINE 聊聊
              </a>
              <Link to="/contact" className="btn-secondary flex items-center justify-center gap-2">
                填寫諮詢表單
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default AboutPage;
