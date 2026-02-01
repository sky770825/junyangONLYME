import { Star, Quote } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { useReviews } from '@/hooks/useJunyangData';
import { cn } from '@/lib/utils';

const SocialProof = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: reviews = [], isLoading } = useReviews();

  return (
    <section ref={ref} className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className={cn(
          'text-center mb-16 transition-all duration-700',
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        )}>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="text-gradient">客戶好評</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            真實客戶的成交故事與回饋
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(isLoading ? [] : reviews).map((review, index) => (
            <div
              key={review.id}
              className={cn(
                'glass-card p-6 card-hover transition-all duration-700',
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              )}
              style={{ transitionDelay: `${0.1 + index * 0.1}s` }}
            >
              {/* Quote Icon */}
              <Quote className="w-8 h-8 text-primary/30 mb-4" />

              {/* Content */}
              <p className="text-foreground leading-relaxed mb-6">
                "{review.content}"
              </p>

              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      'w-4 h-4',
                      i < review.rating
                        ? 'text-primary fill-primary'
                        : 'text-muted-foreground'
                    )}
                  />
                ))}
              </div>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">
                    {review.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <div className="font-medium text-foreground">{review.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {review.type} · {review.display_date || review.date || ''}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SocialProof;
