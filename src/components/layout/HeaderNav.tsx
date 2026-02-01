import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, MessageCircle, Calculator } from 'lucide-react';
import { navLinks } from '@/hooks/useJunyangData';
import { cn } from '@/lib/utils';

const HeaderNav = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
        isScrolled
          ? 'glass py-3 shadow-glass'
          : 'bg-transparent py-5'
      )}
    >
      <div className="container mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <Link 
          to="/" 
          className="flex items-center gap-2 group"
        >
          <span className="text-xl md:text-2xl font-bold text-gradient">
            蔡濬瑒
          </span>
          <span className="hidden sm:inline text-sm text-muted-foreground group-hover:text-foreground transition-colors">
            ｜房仲顧問
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={cn(
                'relative text-sm font-medium transition-colors duration-300',
                'hover:text-primary',
                'after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5',
                'after:bg-primary after:scale-x-0 after:origin-right',
                'after:transition-transform after:duration-300',
                'hover:after:scale-x-100 hover:after:origin-left',
                location.pathname === link.href 
                  ? 'text-primary after:scale-x-100' 
                  : 'text-foreground/80'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden lg:flex items-center gap-3">
          <a
            href="/contact#valuation"
            className="btn-secondary text-sm px-4 py-2.5 flex items-center gap-2"
          >
            <Calculator className="w-4 h-4" />
            免費估價
          </a>
          <a
            href="https://lin.ee/gINspHT"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-sm px-4 py-2.5 flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            加 LINE 諮詢
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden p-2 text-foreground hover:text-primary transition-colors"
          aria-label={isMobileMenuOpen ? '關閉選單' : '開啟選單'}
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={cn(
          'lg:hidden fixed inset-x-0 top-[60px] glass transition-all duration-300',
          isMobileMenuOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-4 pointer-events-none'
        )}
      >
        <nav className="container mx-auto px-4 py-6 flex flex-col gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={cn(
                'text-lg font-medium py-2 transition-colors',
                location.pathname === link.href 
                  ? 'text-primary' 
                  : 'text-foreground/80 hover:text-primary'
              )}
            >
              {link.label}
            </Link>
          ))}
          <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-border">
            <a
              href="/contact#valuation"
              className="btn-secondary text-center py-3 flex items-center justify-center gap-2"
            >
              <Calculator className="w-5 h-5" />
              免費估價
            </a>
            <a
              href="https://lin.ee/gINspHT"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-center py-3 flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              加 LINE 諮詢
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default HeaderNav;
