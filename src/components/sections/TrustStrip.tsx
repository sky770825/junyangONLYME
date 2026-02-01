import { Handshake, Home, Play, Star } from 'lucide-react';
import { useCountUp } from '@/hooks/useScrollAnimation';
import { useMetrics } from '@/hooks/useJunyangData';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ElementType> = {
  handshake: Handshake,
  home: Home,
  play: Play,
  star: Star,
};

const TrustStrip = () => {
  const { data: metrics = [], isLoading } = useMetrics();

  if (isLoading || !metrics.length) return null;

  return (
    <section className="py-16 bg-gradient-to-b from-background to-card/50 border-y border-border/50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {metrics.map((metric, index) => (
            <MetricCard key={metric.id || index} metric={metric} delay={index * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
};

interface MetricCardProps {
  metric: { label: string; value: number; suffix: string; icon: string };
  delay: number;
}

const MetricCard = ({ metric, delay }: MetricCardProps) => {
  const { count, ref, isVisible } = useCountUp(metric.value, 2000);
  const Icon = iconMap[metric.icon] || Star;

  return (
    <div 
      className={cn(
        'text-center p-6 glass-card card-hover transition-all duration-700',
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      )}
      style={{ transitionDelay: `${delay}s` }}
    >
      <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <div className="text-3xl md:text-4xl font-bold text-gradient mb-2">
        <span ref={ref}>{count}</span>
        <span>{metric.suffix}</span>
      </div>
      <div className="text-sm text-muted-foreground">{metric.label}</div>
    </div>
  );
};

export default TrustStrip;
