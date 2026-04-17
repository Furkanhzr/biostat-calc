import React from 'react';
import { useTranslation } from 'react-i18next';
import { Database, Play, AlertCircle } from 'lucide-react';
import { useSimulationConfig } from './hooks/useSimulationConfig';
import { SimulationConfigPanel } from './components/SimulationConfigPanel';
import { ColumnConfigTable } from './components/ColumnConfigTable';
import { DatasetPreviewTable } from './components/DatasetPreviewTable';

// Import CSS specific to data simulation
import './data-simulation.css';

export const DataSimulationPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    config,
    result,
    isSimulating,
    error,
    handleUpdateConfig,
    handleUpdateGlobalDist,
    handleUpdateColumnDist,
    simulate
  } = useSimulationConfig();

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div style={{ paddingTop: "10px", paddingBottom: "3px", paddingLeft: "10px", paddingRight: "10px", backgroundColor: 'rgba(230, 126, 34, 0.1)', color: 'var(--color-secondary)', borderRadius: '10px' }}>
            <Database size={32} />
          </div>
          <h1 style={{ margin: 0, color: 'var(--color-primary)', fontSize: '2rem' }}>
            {t('simulation.title')}
          </h1>
        </div>
        <p className="text-muted" style={{ maxWidth: '1200px', lineHeight: '1.6', fontSize: '1.125rem' }}>
          {t('simulation.description')}
        </p>
      </div>

      <div className="sim-container">
        <SimulationConfigPanel
          config={config}
          onUpdate={handleUpdateConfig}
        />

        <ColumnConfigTable
          config={config}
          onUpdateGlobal={handleUpdateGlobalDist}
          onUpdateColumn={handleUpdateColumnDist}
        />

        {error && (
          <div className="sim-alert">
            <AlertCircle size={22} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ margin: '1rem 0' }}>
          <button
            className="sim-btn-primary"
            onClick={simulate}
            disabled={isSimulating}
          >
            {isSimulating ? (
              <>
                <div className="sim-spinner"></div>
                <span>{t('simulation.simulating')}</span>
              </>
            ) : (
              <>
                <Play size={22} fill="currentColor" />
                <span>{t('simulation.button')}</span>
              </>
            )}
          </button>
        </div>

        {result && (
          <DatasetPreviewTable result={result} config={config} />
        )}
      </div>
    </div>
  );
};
