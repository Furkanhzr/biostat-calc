import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, FunctionSquare, Calculator, Activity, X, Database } from 'lucide-react';
import './Sidebar.css';

interface SidebarProps {
  isOpen?: boolean;
  closeMenu?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, closeMenu }) => {
  const { t } = useTranslation();
  const location = useLocation();

  return (
    <aside className={`app-sidebar ${isOpen ? 'mobile-open' : ''}`}>
      {closeMenu && (
        <button className="mobile-close-btn" onClick={closeMenu}>
          <X size={24} />
        </button>
      )}
      <nav className="sidebar-nav">
        <ul className="nav-list">
          <li>
            <NavLink to="/" className={({ isActive }) => isActive && location.pathname === '/' ? "nav-link active" : "nav-link"} end onClick={closeMenu}>
              <Home size={20} />
              <span title={t('nav.home')}>{t('nav.home')}</span>
            </NavLink>
          </li>

          <li className="nav-section-title">{t('nav.theoretical_prob_calc')}</li>

          <li>
            <NavLink
              to="/categories/discrete"
              className={({ isActive }) => isActive || location.pathname.includes('/distributions/poisson') || location.pathname.includes('/distributions/bernoulli') || location.pathname.includes('/distributions/binomial') ? "nav-link active" : "nav-link"}
              onClick={closeMenu}
            >
              <FunctionSquare size={20} />
              <span title={t('nav.discrete')}>{t('nav.discrete')}</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/categories/continuous"
              className={({ isActive }) => isActive || location.pathname.includes('/distributions/normal') || location.pathname.includes('/distributions/uniform') || location.pathname.includes('/distributions/exponential') ? "nav-link active" : "nav-link"}
              onClick={closeMenu}
            >
              <Activity size={20} />
              <span title={t('nav.continuous')}>{t('nav.continuous')}</span>
            </NavLink>
          </li>

          <li className="nav-section-title">{t('nav.data_tools')}</li>
          <li>
            <NavLink to="/simulation/dataset" className={({ isActive }) => isActive || location.pathname.includes('/simulation/dataset') ? "nav-link active" : "nav-link"} onClick={closeMenu}>
              <Database size={20} />
              {t('nav.data_simulation')}
            </NavLink>
          </li>

          <li className="nav-section-title">{t('nav.matrix')} ({t('nav.soon')})</li>
          <li>
            <div className="nav-link disabled" title={t('nav.added_future_version')}>
              <Calculator size={20} />
              <span>{t('nav.matrix')}</span>
            </div>
          </li>
        </ul>
      </nav>
    </aside>
  );
};
