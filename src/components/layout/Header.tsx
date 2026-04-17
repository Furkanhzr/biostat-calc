import React from 'react';
import { useTranslation } from 'react-i18next';
import { GraduationCap, Globe, Menu } from 'lucide-react';
import './Header.css';

interface HeaderProps {
  toggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ toggleMobileMenu }) => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'tr' ? 'en' : 'tr');
  };

  return (
    <header className="app-header">
      <div className="header-brand">
        {toggleMobileMenu && (
          <button className="mobile-menu-btn" onClick={toggleMobileMenu}>
            <Menu size={24} />
          </button>
        )}
        <div className="logo-placeholder">
          <img
            src="/inonu-logo.png"
            alt="Inonu University Logo"
            style={{ width: '180%', height: '100%', objectFit: 'contain', borderRadius: '50%' }}
            onError={(e) => {
              // Fallback to GraduationCap if logo doesn't exist
              e.currentTarget.style.display = 'none';
              if (e.currentTarget.nextElementSibling) {
                (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'block';
              }
            }}
          />
          <GraduationCap
            size={32}
            color="var(--color-primary)"
            style={{ display: 'none' }} // Hidden by default, shown on image error
          />
        </div>
        <div className="brand-text">
          <h1>{t('app.university')}</h1>
          <h2>{t('app.faculty')} - {t('app.title')}</h2>
        </div>
      </div>
      <div className="header-actions">
        <button className="lang-toggle-btn" onClick={toggleLanguage} title="Change Language">
          <Globe size={20} />
          <span className="lang-text">{i18n.language.toUpperCase()}</span>
        </button>
      </div>
    </header>
  );
};
