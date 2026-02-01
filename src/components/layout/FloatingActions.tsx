import { useState, useEffect } from 'react';
import { MessageCircle, Calculator, ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';

const FloatingActions = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > window.innerHeight);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const actions = [
    {
      id: 'line',
      icon: MessageCircle,
      label: 'LINE 客服',
      href: 'https://lin.ee/gINspHT',
      show: true,
    },
    {
      id: 'valuation',
      icon: Calculator,
      label: '免費估價',
      href: '/contact#valuation',
      show: true,
    },
    {
      id: 'top',
      icon: ArrowUp,
      label: '回頂部',
      onClick: scrollToTop,
      show: showScrollTop,
    },
  ];

  return (
    <div className="fixed right-4 md:right-6 bottom-24 md:bottom-8 z-40 flex flex-col gap-3">
      {actions.map((action) => (
        <div
          key={action.id}
          className={cn(
            'relative group transition-all duration-300',
            action.show 
              ? 'opacity-100 translate-x-0' 
              : 'opacity-0 translate-x-4 pointer-events-none'
          )}
        >
          {/* Tooltip */}
          <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-card text-foreground text-sm font-medium rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-card">
            {action.label}
          </span>

          {/* Button */}
          {action.href ? (
            <a
              href={action.href}
              target={action.href.startsWith('http') ? '_blank' : undefined}
              rel={action.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className={cn(
                'fab w-12 h-12 md:w-14 md:h-14',
                'glow-border'
              )}
              aria-label={action.label}
            >
              <action.icon className="w-5 h-5 md:w-6 md:h-6 text-primary-foreground" />
            </a>
          ) : (
            <button
              onClick={action.onClick}
              className={cn(
                'fab w-12 h-12 md:w-14 md:h-14',
                'glow-border'
              )}
              aria-label={action.label}
            >
              <action.icon className="w-5 h-5 md:w-6 md:h-6 text-primary-foreground" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default FloatingActions;
