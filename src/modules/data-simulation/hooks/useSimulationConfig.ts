import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  SimulationConfig,
  SimulationResult,
  ColumnDistributionConfig,
  DistributionType
} from '../types/simulation';
import { validateDistributionConfig, validateSimulationBounds } from '../utils/validation';
import { generateDataset } from '../engine/simulator';

export const useSimulationConfig = () => {
  const { t } = useTranslation();

  const [config, setConfig] = useState<SimulationConfig>({
    rows: 100,
    cols: 3,
    mode: 'global',
    globalDistribution: {
      id: 'global-dist',
      name: 'All Columns',
      distribution: 'normal',
      parameters: { mean: 0, sd: 1 }
    },
    columnDistributions: [
      { id: 'col-1', name: 'Var1', distribution: 'normal', parameters: { mean: 0, sd: 1 } },
      { id: 'col-2', name: 'Var2', distribution: 'normal', parameters: { mean: 0, sd: 1 } },
      { id: 'col-3', name: 'Var3', distribution: 'normal', parameters: { mean: 0, sd: 1 } }
    ]
  });

  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Clear result to preserve Data Lifecycle consistency when configs change
  const handleUpdateConfig = useCallback((updates: Partial<SimulationConfig>) => {
    setResult(null); // Dirty State Management
    setConfig(prev => {
      const next = { ...prev, ...updates };

      if (updates.cols !== undefined && updates.cols !== prev.cols) {
        const diff = updates.cols - prev.columnDistributions.length;
        if (diff > 0) {
          const newCols = Array.from({ length: diff }, (_, i) => ({
            id: `col-${prev.columnDistributions.length + i + 1}`,
            name: `Var${prev.columnDistributions.length + i + 1}`,
            distribution: 'normal' as DistributionType,
            parameters: { mean: 0, sd: 1 }
          }));
          next.columnDistributions = [...prev.columnDistributions, ...newCols];
        } else if (diff < 0) {
          next.columnDistributions = prev.columnDistributions.slice(0, updates.cols);
        }
      }
      return next;
    });
  }, []);

  const handleUpdateGlobalDist = useCallback((updates: Partial<ColumnDistributionConfig>) => {
    setResult(null);
    setConfig(prev => ({
      ...prev,
      globalDistribution: { ...prev.globalDistribution, ...updates }
    }));
  }, []);

  const handleUpdateColumnDist = useCallback((index: number, updates: Partial<ColumnDistributionConfig>) => {
    setResult(null);
    setConfig(prev => {
      const newCols = [...prev.columnDistributions];
      newCols[index] = { ...newCols[index], ...updates };
      return { ...prev, columnDistributions: newCols };
    });
  }, []);

  const simulate = useCallback(async () => {
    setError(null);
    setIsSimulating(true);

    try {
      // 1. Global Bounds Validation
      const boundsError = validateSimulationBounds(config);
      if (boundsError) {
        throw new Error(t(boundsError));
      }

      // Determine active target configs for dataset columns
      const activeConfigs = config.mode === 'global'
        ? Array(config.cols).fill(config.globalDistribution).map((gcd, i) => ({ ...gcd, name: `Var${i + 1}`, id: `col-${i}` }))
        : config.columnDistributions;

      // 2. Deep Deep Distribution Parameters Validation
      for (const colConfig of activeConfigs) {
        const errorKey = validateDistributionConfig(colConfig);
        if (errorKey) {
          throw new Error(t(errorKey));
        }
      }

      const headers = activeConfigs.map(c => c.name || c.id);

      // 3. Isolated Math Execution (Promise Wrapped)
      // This allows the browser to breathe and clears path for future Web-Worker integrations.
      const data = await generateDataset(config.rows, config.cols, activeConfigs);

      setResult({ data, headers });
    } catch (err: any) {
      setError(err.message || t('simulation.error.unknown'));
    } finally {
      setIsSimulating(false);
    }
  }, [config, t]);

  return {
    config,
    result,
    isSimulating,
    error,
    handleUpdateConfig,
    handleUpdateGlobalDist,
    handleUpdateColumnDist,
    simulate
  };
};
