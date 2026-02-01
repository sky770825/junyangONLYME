import { useState } from 'react';
import Layout from '@/components/layout/Layout';
import { Play, X } from 'lucide-react';
import { useWorks, workCategories } from '@/hooks/useJunyangData';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { cn } from '@/lib/utils';

const WorksPage = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: works = [], isLoading } = useWorks();
  const [activeCategory, setActiveCategory] = useState('全部');
  const [selectedWork, setSelectedWork] = useState<any>(null);

  const filteredWorks = activeCategory === '全部'
    ? works
    : works.filter(w => w.category === activeCategory);

  return (
    <Layout>
      {/* Hero */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-card to-background">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="text-gradient">影音作品</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            精選短影音案例，看看我們如何讓物件曝光最大化
          </p>
        </div>
      </section>

      {/* Works Grid */}
      <section ref={ref} className="py-20 bg-background">
        <div className="container mx-auto px-4">
          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-10 justify-center">
            {workCategories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300',
                  activeCategory === category
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                )}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorks.map((work, index) => (
              <div
                key={work.id}
                onClick={() => setSelectedWork(work)}
                className={cn(
                  'group glass-card overflow-hidden card-hover cursor-pointer transition-all duration-700',
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                )}
                style={{ transitionDelay: `${index * 0.1}s` }}
              >
                {/* Thumbnail */}
                <div className="relative aspect-[9/16] sm:aspect-video overflow-hidden">
                  <img
                    src={work.thumbnail_url || work.thumbnail || '/placeholder.svg'}
                    alt={work.title}
                    className="w-full h-full object-cover card-image transition-transform duration-500"
                  />
                  {/* Play Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-20 h-20 rounded-full bg-primary/90 flex items-center justify-center animate-pulse-glow">
                      <Play className="w-10 h-10 text-primary-foreground ml-1" />
                    </div>
                  </div>
                  {/* Platform Badge */}
                  <span className="absolute top-3 right-3 px-3 py-1 text-sm font-bold rounded-lg bg-black/60 text-white">
                    {work.platform}
                  </span>
                </div>
                {/* Content */}
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">
                      {work.category}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {work.views} 觀看
                    </span>
                  </div>
                  <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">
                    {work.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {selectedWork && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setSelectedWork(null)}
        >
          <div 
            className="relative w-full max-w-4xl glass-card p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedWork(null)}
              className="absolute -top-12 right-0 p-2 text-white hover:text-primary transition-colors"
            >
              <X className="w-8 h-8" />
            </button>
            <div className="aspect-video bg-black rounded-lg flex items-center justify-center">
              <div className="text-center">
                <Play className="w-16 h-16 text-primary mx-auto mb-4" />
                <p className="text-white font-medium">{selectedWork.title}</p>
                <p className="text-muted-foreground text-sm mt-2">
                  （影片播放器預留位置）
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default WorksPage;
