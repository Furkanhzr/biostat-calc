import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { SimulationConfig } from '../types/simulation';

interface SimulationConfigPanelProps {
  config: SimulationConfig;
  onUpdate: (updates: Partial<SimulationConfig>) => void;
}

export const SimulationConfigPanel: React.FC<SimulationConfigPanelProps> = ({ config, onUpdate }) => {
  const { t } = useTranslation();

  const [rowInput, setRowInput] = useState<string>(config.rows ? config.rows.toString() : '');
  const [colInput, setColInput] = useState<string>(config.cols ? config.cols.toString() : '');

  // Synchronize local state with external config changes (e.g. resets)
  useEffect(() => {
    setRowInput(config.rows === 0 ? '' : config.rows.toString());
  }, [config.rows]);

  useEffect(() => {
    setColInput(config.cols === 0 ? '' : config.cols.toString());
  }, [config.cols]);

  const handleRowChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/^0+(?=\d)/, ''); // block "05" -> "5"
    setRowInput(val);
    const num = parseInt(val, 10);
    onUpdate({ rows: isNaN(num) ? 0 : num });
  };

  const handleColChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/^0+(?=\d)/, '');
    setColInput(val);
    const num = parseInt(val, 10);
    onUpdate({ cols: isNaN(num) ? 0 : num });
  };

  return (
    <section className="sim-section">
      <header className="sim-section-header">
        <h2 className="sim-section-title">{t('simulation.step1')}</h2>
      </header>
      
      <div className="sim-section-body">
        <div className="sim-grid">
          <div className="sim-form-group">
            <label className="sim-label">{t('simulation.config.rows')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={rowInput}
              onChange={handleRowChange}
              min={1}
              max={10000}
            />
            <span className="sim-hint">{t('simulation.config.rowsLimit')}</span>
          </div>

          <div className="sim-form-group">
            <label className="sim-label">{t('simulation.config.cols')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={colInput}
              onChange={handleColChange}
              min={1}
              max={50}
            />
            <span className="sim-hint">{t('simulation.config.colsLimit')}</span>
          </div>
        </div>

        <div className="sim-form-group" style={{ marginTop: '1.5rem' }}>
          <label className="sim-label">{t('simulation.config.mode')}</label>
          <div className="sim-radio-cards">
            <label className="sim-radio-card">
              <input 
                type="radio" 
                name="mode" 
                value="global" 
                checked={config.mode === 'global'}
                onChange={() => onUpdate({ mode: 'global' })}
              />
              <span className="sim-radio-content">{t('simulation.config.modeGlobal')}</span>
            </label>
            
            <label className="sim-radio-card">
              <input 
                type="radio" 
                name="mode" 
                value="individual" 
                checked={config.mode === 'individual'}
                onChange={() => onUpdate({ mode: 'individual' })}
              />
              <span className="sim-radio-content">{t('simulation.config.modeIndividual')}</span>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
};
