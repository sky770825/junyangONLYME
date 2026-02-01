import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { useWorks, workCategories } from '@/hooks/useJunyangData';
import { cn } from '@/lib/utils';

const WorksCarousel = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: works = [], isLoading } = useWorks();
  const [activeCategory, setActiveCategory] = useState('全部');
  const [currentIndex, setCurrentIndex] = useState(0);

  const filteredWorks = activeCategory === '全部' 
    ? works 
    : works.filter(w => w.category === activeCategory);

  const nextSlide = () => {
    setCurrentIndex((prev) => 
      prev >= filteredWorks.length - 3 ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => 
      prev <= 0 ? Math.max(filteredWorks.length - 3, 0) : prev - 1
    );
  };

  return (
    <section ref={ref} className="py-20 bg-card/50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className={cn(
          'flex flex-col md:flex-row md:items-end justify-between mb-12 transition-all duration-700',
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        )}>
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="text-gradient">影音作品</span>
            </h2>
            <p className="text-muted-foreground">
              看看我們如何用短影音讓物件曝光最大化
            </p>
          </div>
          <Link 
            to="/works" 
            className="mt-4 md:mt-0 flex items-center text-primary hover:underline"
          >
            查看全部作品
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>

        {/* Category Filters */}
        <div className={cn(
          'flex flex-wrap gap-2 mb-8 transition-all duration-700',
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        )} style={{ transitionDelay: '0.1s' }}>
          {workCategories.map((category) => (
            <button
              key={category}
              onClick={() => {
                setActiveCategory(category);
                setCurrentIndex(0);
              }}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all duration-300',
                activeCategory === category
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              )}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Carousel */}
        <div className="relative">
          {/* Navigation Buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors"
            aria-label="上一個"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors"
            aria-label="下一個"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Cards */}
          <div className="overflow-hidden mx-8">
            <div 
              className="flex gap-6 transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${currentIndex * (100 / 3 + 2)}%)` }}
            >
              {filteredWorks.map((work, index) => (
                <div
                  key={work.id}
                  className={cn(
                    'flex-none w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]',
                    'transition-all duration-700',
                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                  )}
                  style={{ transitionDelay: `${0.2 + index * 0.1}s` }}
                >
                  <div className="group glass-card overflow-hidden card-hover">
                    {/* Thumbnail */}
                    <div className="relative aspect-[9/16] sm:aspect-video overflow-hidden">
                      <img
                        src={work.thumbnail_url || work.thumbnail || '/placeholder.svg'}
                        alt={work.title}
                        className="w-full h-full object-cover card-image transition-transform duration-500"
                      />
                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center">
                          <Play className="w-8 h-8 text-primary-foreground ml-1" />
                        </div>
                      </div>
                      {/* Platform Badge */}
                      <span className="absolute top-3 right-3 px-2 py-1 text-xs font-bold rounded bg-black/50 text-white">
                        {work.platform}
                      </span>
                    </div>
                    {/* Content */}
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                          {work.category}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {work.views} 觀看
                        </span>
                      </div>
                      <h3 className="font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {work.title}
                      </h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WorksCarousel;
