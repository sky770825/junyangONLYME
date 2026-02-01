import { ChevronDown, MessageCircle, Sparkles, BadgeCheck } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import heroBg from '@/assets/hero-bg.jpg';
import { cn } from '@/lib/utils';

const HeroMedia = () => {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  const highlights = [
    { icon: Sparkles, text: '短影音曝光' },
    { icon: BadgeCheck, text: '免費估價' },
  ];

  return (
    <section
      ref={ref}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background Image with Parallax */}
      <div className="absolute inset-0 parallax-container">
        <img
          src={heroBg}
          alt="高級住宅"
          className="parallax-bg object-cover"
          style={{ transform: 'translateY(0)' }}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-hero" />
        {/* Vignette */}
        <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-background/80" />
      </div>

      {/* Content */}
      <div className="relative container mx-auto px-4 py-32 text-center">
        <div
          className={cn(
            'max-w-4xl mx-auto space-y-8 transition-all duration-700',
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          )}
        >
          {/* Main Title - 2 段聚焦定位與價值 */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
            <span className="text-foreground">楊梅・埔心</span>
            <span className="text-gradient">房仲顧問</span>
            <br className="hidden sm:block" />
            <span className="text-foreground text-2xl md:text-3xl lg:text-4xl">
              短影音讓物件被看見
            </span>
          </h1>

          {/* Subtitle - 口語化 */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            賣屋、買房、短影音行銷，一站式專業服務
          </p>

          {/* Highlight Tags - 手機版只顯示 2 個 */}
          <div className="flex flex-wrap justify-center gap-4">
            {highlights.map((item, index) => (
              <div
                key={index}
                className={cn(
                  'glass-card flex items-center gap-2 px-4 py-2 transition-all duration-700',
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                )}
              >
                <item.icon className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">{item.text}</span>
              </div>
            ))}
          </div>

          {/* 單一主 CTA */}
          <div className="pt-4">
            <a
              href="https://lin.ee/gINspHT"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-lg px-8 py-4 inline-flex items-center justify-center gap-3"
            >
              <MessageCircle className="w-5 h-5" />
              加 LINE 諮詢
            </a>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <ChevronDown className="w-8 h-8 text-primary/60" />
        </div>
      </div>
    </section>
  );
};

export default HeroMedia;
