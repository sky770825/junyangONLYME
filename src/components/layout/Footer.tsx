import { Link } from 'react-router-dom';
import { Home, MessageCircle, Phone, Mail, MapPin } from 'lucide-react';
import { navLinks } from '@/hooks/useJunyangData';
import { useSiteSettings } from '@/hooks/useSiteSettings';

const Footer = () => {
  const { settings } = useSiteSettings();
  const brandName = settings.brand_name || '蔡濬瑒｜房仲顧問';
  const serviceAreaDesc = settings.service_area_detail || '專注楊梅・埔心地區，以短影音與內容行銷為核心，提供專業的房屋買賣與諮詢服務。';

  return (
    <footer className="bg-card border-t border-border">
      {/* Main Action Buttons */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Link
            to="/"
            className="btn-secondary flex items-center justify-center gap-3 text-lg py-4 px-8 flex-1 sm:flex-none sm:min-w-[200px]"
          >
            <Home className="w-5 h-5" />
            回首頁
          </Link>
          <a
            href={settings.line_url || 'https://lin.ee/gINspHT'}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary flex items-center justify-center gap-3 text-lg py-4 px-8 flex-1 sm:flex-none sm:min-w-[200px]"
          >
            <MessageCircle className="w-5 h-5" />
            LINE 客服
          </a>
        </div>

        {/* Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-border">
          {/* Brand */}
          <div>
            <h3 className="text-xl font-bold text-gradient mb-4">
              {brandName}
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">
              {serviceAreaDesc}
            </p>
            <div className="space-y-2 text-sm text-muted-foreground">
              {settings.contact_phone && (
                <a 
                  href={`tel:${settings.contact_phone.replace(/\s/g, '')}`}
                  className="flex items-center gap-2 hover:text-primary transition-colors"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  {settings.contact_phone}
                </a>
              )}
              {settings.contact_email && (
                <a 
                  href={`mailto:${settings.contact_email}`}
                  className="flex items-center gap-2 hover:text-primary transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  {settings.contact_email}
                </a>
              )}
              {settings.service_area && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 shrink-0" />
                  服務區域：{settings.service_area}
                </div>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">快速連結</h4>
            <nav className="grid grid-cols-2 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">服務項目</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>短影音拍攝與行銷</li>
              <li>房屋免費估價</li>
              <li>賣屋委託服務</li>
              <li>買方找房諮詢</li>
              <li>貸款規劃試算</li>
              <li>稅務策略諮詢</li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} 蔡濬瑒｜房仲顧問. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
