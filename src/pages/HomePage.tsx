import React from 'react';
import { useTranslation } from 'react-i18next';
import { FunctionSquare, Calculator, Activity, Database } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="container" style={{ maxWidth: '800px', margin: '3rem auto' }}>
      <div className="card text-center">
        <h1 className="card-title" style={{ borderBottom: 'none', fontSize: 'var(--font-size-3xl)' }}>
          {t('home.welcome')}
        </h1>
        <p className="text-muted" style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-8)' }}>
          {t('home.description')}
        </p>

        <h3 style={{ marginBottom: 'var(--space-4)' }}>{t('home.select_module')}</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-6)' }}>
          <button
            className="module-card-btn"
            onClick={() => navigate('/categories/discrete')}
          >
            <FunctionSquare size={48} color="var(--color-primary)" />
            <h4>{t('nav.discrete')}</h4>
            <span className="text-muted text-sm">{t('distributions.poisson.title')} {t('nav.etc')}</span>
          </button>

          <button
            className="module-card-btn"
            onClick={() => navigate('/categories/continuous')}
          >
            <Activity size={48} color="var(--color-primary)" />
            <h4>{t('nav.continuous')}</h4>
            <span className="text-muted text-sm">{t('distributions.normal.title')} {t('nav.etc')}</span>
          </button>

          <button
            className="module-card-btn"
            onClick={() => navigate('/simulation/dataset')}
          >
            <Database size={48} color="var(--color-primary)" />
            <h4>{t('nav.data_simulation')}</h4>
            <span className="text-muted text-sm">{t('nav.data_simulation_desc')}</span>
          </button>

          <button
            className="module-card-btn disabled"
            disabled
            title={t('nav.added_soon')}
          >
            <Calculator size={48} color="var(--color-text-muted)" />
            <h4 className="text-muted">{t('nav.matrix')}</h4>
            <span className="text-muted text-sm">{t('nav.in_development')}</span>
          </button>
        </div>
      </div>

      <style>{`
        .module-card-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-6);
          background-color: var(--color-bg-card);
          border: 2px solid var(--color-border);
          border-radius: var(--radius-md);
          transition: all 0.2s;
        }

        .module-card-btn:hover:not(.disabled) {
          border-color: var(--color-primary);
          box-shadow: var(--shadow-md);
          transform: translateY(-2px);
        }

        .module-card-btn.disabled {
          opacity: 0.6;
          cursor: not-allowed;
          background-color: var(--color-bg-main);
        }

        .text-sm {
          font-size: var(--font-size-sm);
        }
      `}</style>
    </div>
  );
};
