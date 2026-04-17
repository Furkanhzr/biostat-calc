import React from 'react';
import { useTranslation } from 'react-i18next';
import type { SimulationConfig, ColumnDistributionConfig } from '../types/simulation';
import { DistributionParameterFields } from './DistributionParameterFields';

interface ColumnConfigTableProps {
  config: SimulationConfig;
  onUpdateGlobal: (updates: Partial<ColumnDistributionConfig>) => void;
  onUpdateColumn: (index: number, updates: Partial<ColumnDistributionConfig>) => void;
}

export const ColumnConfigTable: React.FC<ColumnConfigTableProps> = ({ config, onUpdateGlobal, onUpdateColumn }) => {
  const { t } = useTranslation();

  return (
    <section className="sim-section">
      <header className="sim-section-header">
        <h2 className="sim-section-title">{t('simulation.step2')}</h2>
      </header>
      
      <div className="sim-section-body">
        {config.mode === 'global' ? (
          <div>
            <p className="text-muted" style={{ marginBottom: '1rem' }}>{t('simulation.config.globalDesc')}</p>
            <div 
              className="sim-param-row"
              style={{ 
                backgroundColor: 'var(--color-bg-hover, #F8FAFC)', 
                padding: '1.25rem', 
                borderRadius: 'var(--radius-md, 8px)', 
                border: '1px solid var(--color-border, #E0E6ED)' 
              }}
            >
              <DistributionParameterFields 
                config={config.globalDistribution} 
                onChange={onUpdateGlobal} 
              />
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p className="text-muted" style={{ marginBottom: '0.5rem' }}>{t('simulation.config.individualDesc', 'Her bir sütunu ayrı ayrı yapılandırın.')}</p>
            {config.columnDistributions.map((colConfig, idx) => (
              <div 
                key={colConfig.id} 
                className="sim-param-row with-col-name"
                style={{ 
                  position: 'relative',
                  zIndex: 50 - idx,
                  backgroundColor: 'var(--color-bg-hover, #F8FAFC)', 
                  padding: '1.25rem', 
                  borderRadius: 'var(--radius-md, 8px)', 
                  border: '1px solid var(--color-border, #E0E6ED)' 
                }}
              >
                <div className="sim-form-group">
                  <label className="sim-label">{t('simulation.config.colName')} {idx + 1}</label>
                  <input 
                    type="text" 
                    className="sim-input"
                    value={colConfig.name}
                    onChange={(e) => onUpdateColumn(idx, { name: e.target.value })}
                    placeholder={`Var${idx + 1}`}
                  />
                </div>
                
                <DistributionParameterFields 
                  config={colConfig} 
                  onChange={(updates) => onUpdateColumn(idx, updates)} 
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
