import { Link } from 'react-router-dom';
import { Video, Home, Search, ArrowRight } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { useServices } from '@/hooks/useJunyangData';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ElementType> = {
  video: Video,
  home: Home,
  search: Search,
};

const ServicesPreview = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: services = [], isLoading } = useServices();

  return (
    <section ref={ref} className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className={cn(
          'text-center mb-16 transition-all duration-700',
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        )}>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="text-gradient">專業服務</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            從短影音行銷到成交服務，提供一站式的房產解決方案
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {(isLoading ? [] : services).map((service, index) => {
            const Icon = iconMap[service.icon] || Video;
            return (
              <Link
                key={service.id || service.slug || index}
                to="/services"
                className={cn(
                  'group glass-card p-8 card-hover glow-border transition-all duration-700',
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                )}
                style={{ transitionDelay: `${0.1 + index * 0.1}s` }}
              >
                {/* Icon */}
                <div className="w-16 h-16 mb-6 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {service.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                  {service.description}
                </p>

                {/* Features */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {(Array.isArray(service.features) ? service.features : []).map((feature, i) => (
                    <span
                      key={i}
                      className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground"
                    >
                      {feature}
                    </span>
                  ))}
                </div>

                {/* Link */}
                <div className="flex items-center text-primary text-sm font-medium">
                  <span>了解更多</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesPreview;
