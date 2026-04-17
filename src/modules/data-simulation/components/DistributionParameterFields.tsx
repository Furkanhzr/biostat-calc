import React from 'react';
import { useTranslation } from 'react-i18next';
import type { ColumnDistributionConfig } from '../types/simulation';
import { CustomSelect } from './CustomSelect';

interface DistributionParameterFieldsProps {
  config: ColumnDistributionConfig;
  onChange: (updates: Partial<ColumnDistributionConfig>) => void;
}

export const DistributionParameterFields: React.FC<DistributionParameterFieldsProps> = ({ config, onChange }) => {
  const { t } = useTranslation();

  const handleParamChange = (paramName: string, value: string) => {
    const numValue = value === '' ? undefined : Number(value);
    onChange({
      parameters: {
        ...config.parameters,
        [paramName]: numValue
      }
    });
  };

  const handleDistributionChange = (value: string) => {
    const newDist = value as any;
    let defaultParams = {};
    if (newDist === 'normal') defaultParams = { mean: 0, sd: 1 };
    if (newDist === 'poisson') defaultParams = { lambda: 1 };
    if (newDist === 'uniform') defaultParams = { min: 0, max: 10 };
    if (newDist === 'bernoulli') defaultParams = { p: 0.5 };
    if (newDist === 'binomial') defaultParams = { n: 10, p: 0.5 };
    if (newDist === 'geometric') defaultParams = { p: 0.5 };
    if (newDist === 'exponential') defaultParams = { lambda: 1 };
    if (newDist === 'gamma') defaultParams = { alpha: 2, lambda: 1 };
    if (newDist === 'erlang') defaultParams = { k: 2, lambda: 1 };
    if (newDist === 'negative_binomial') defaultParams = { r: 3, p: 0.5 };
    if (newDist === 'hypergeometric') defaultParams = { N: 50, K: 10, n: 5 };
    if (newDist === 'multinomial') defaultParams = { n: 10, probabilities: '0.2, 0.5, 0.3' };
    if (newDist === 'discrete_uniform') defaultParams = { min: 1, max: 6 };
    if (newDist === 'skellam') defaultParams = { mu1: 5, mu2: 2 };
    if (newDist === 'beta') defaultParams = { alpha: 2, beta: 5 };
    if (newDist === 'chi_square') defaultParams = { df: 2 };
    if (newDist === 't_distribution') defaultParams = { df: 10 };
    if (newDist === 'f_distribution') defaultParams = { df1: 5, df2: 10 };

    onChange({
      distribution: newDist,
      parameters: defaultParams
    });
  };

  return (
    <>
      <div className="sim-form-group">
        <label className="sim-label">{t('simulation.config.distribution')}</label>
        <CustomSelect 
          value={config.distribution}
          onChange={handleDistributionChange}
          searchable={true}
          searchPlaceholder={t('simulation.config.search_distribution')}
          noResultsText={t('simulation.config.no_results')}
          options={[
            { value: "normal", label: t('distributions.normal.title') },
            { value: "poisson", label: t('distributions.poisson.title') },
            { value: "uniform", label: t('distributions.uniform.title') },
            { value: "bernoulli", label: t('distributions.bernoulli.title') },
            { value: "binomial", label: t('distributions.binomial.title') },
            { value: "geometric", label: t('distributions.geometric.title') },
            { value: "exponential", label: t('distributions.exponential.title') },
            { value: "gamma", label: t('distributions.gamma.title') },
            { value: "erlang", label: t('distributions.erlang.title') },
            { value: "negative_binomial", label: t('distributions.negative_binomial.title') },
            { value: "hypergeometric", label: t('distributions.hypergeometric.title') },
            { value: "multinomial", label: t('distributions.multinomial.title') },
            { value: "discrete_uniform", label: t('distributions.discrete_uniform.title') },
            { value: "skellam", label: t('distributions.skellam.title') },
            { value: "beta", label: t('distributions.beta.title') },
            { value: "chi_square", label: t('distributions.chi_square.title') },
            { value: "t_distribution", label: t('distributions.student_t.title') },
            { value: "f_distribution", label: t('distributions.f_distribution.title') }
          ]}
        />
      </div>

      {config.distribution === 'normal' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.normal.mean_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.mean ?? ''}
              onChange={(e) => handleParamChange('mean', e.target.value)}
              step="any"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.normal.sd_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.sd ?? ''}
              onChange={(e) => handleParamChange('sd', e.target.value)}
              min="0.0001"
              step="any"
            />
          </div>
        </>
      )}

      {config.distribution === 'poisson' && (
        <div className="sim-form-group">
          <label className="sim-label">{t('distributions.poisson.lambda_label')}</label>
          <input 
            type="number" 
            className="sim-input"
            value={config.parameters.lambda ?? ''}
            onChange={(e) => handleParamChange('lambda', e.target.value)}
            min="0.0001"
            step="any"
          />
        </div>
      )}

      {config.distribution === 'uniform' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.uniform.a_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.min ?? ''}
              onChange={(e) => handleParamChange('min', e.target.value)}
              step="any"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.uniform.b_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.max ?? ''}
              onChange={(e) => handleParamChange('max', e.target.value)}
              step="any"
            />
          </div>
        </>
      )}

      {config.distribution === 'bernoulli' && (
        <div className="sim-form-group">
          <label className="sim-label">{t('distributions.bernoulli.p_label')}</label>
          <input 
            type="number" 
            className="sim-input"
            value={config.parameters.p ?? ''}
            onChange={(e) => handleParamChange('p', e.target.value)}
            min="0"
            max="1"
            step="0.01"
          />
        </div>
      )}

      {config.distribution === 'binomial' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.binomial.n_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.n ?? ''}
              onChange={(e) => handleParamChange('n', e.target.value)}
              min="1"
              step="1"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.binomial.p_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.p ?? ''}
              onChange={(e) => handleParamChange('p', e.target.value)}
              min="0"
              max="1"
              step="0.01"
            />
          </div>
        </>
      )}

      {config.distribution === 'geometric' && (
        <div className="sim-form-group">
          <label className="sim-label">{t('distributions.geometric.p_label')}</label>
          <input 
            type="number" 
            className="sim-input"
            value={config.parameters.p ?? ''}
            onChange={(e) => handleParamChange('p', e.target.value)}
            min="0.0001"
            max="1"
            step="0.01"
          />
        </div>
      )}

      {config.distribution === 'exponential' && (
        <div className="sim-form-group">
          <label className="sim-label">{t('distributions.exponential.lambda_label')}</label>
          <input 
            type="number" 
            className="sim-input"
            value={config.parameters.lambda ?? ''}
            onChange={(e) => handleParamChange('lambda', e.target.value)}
            min="0.0001"
            step="any"
          />
        </div>
      )}

      {config.distribution === 'gamma' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.gamma.alpha_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.alpha ?? ''}
              onChange={(e) => handleParamChange('alpha', e.target.value)}
              min="0.0001"
              step="any"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.gamma.lambda_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.lambda ?? ''}
              onChange={(e) => handleParamChange('lambda', e.target.value)}
              min="0.0001"
              step="any"
            />
          </div>
        </>
      )}

      {config.distribution === 'erlang' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.erlang.k_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.k ?? ''}
              onChange={(e) => handleParamChange('k', e.target.value)}
              min="1"
              step="1"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.erlang.lambda_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.lambda ?? ''}
              onChange={(e) => handleParamChange('lambda', e.target.value)}
              min="0.0001"
              step="any"
            />
          </div>
        </>
      )}

      {config.distribution === 'negative_binomial' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.negative_binomial.r_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.r ?? ''}
              onChange={(e) => handleParamChange('r', e.target.value)}
              min="1"
              step="1"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.negative_binomial.p_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.p ?? ''}
              onChange={(e) => handleParamChange('p', e.target.value)}
              min="0.0001"
              max="1"
              step="0.01"
            />
          </div>
        </>
      )}

      {config.distribution === 'hypergeometric' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.hypergeometric.population_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.N ?? ''}
              onChange={(e) => handleParamChange('N', e.target.value)}
              min="1"
              step="1"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.hypergeometric.successes_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.K ?? ''}
              onChange={(e) => handleParamChange('K', e.target.value)}
              min="0"
              step="1"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.hypergeometric.sample_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.n ?? ''}
              onChange={(e) => handleParamChange('n', e.target.value)}
              min="0"
              step="1"
            />
          </div>
        </>
      )}

      {config.distribution === 'multinomial' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.multinomial.n_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.n ?? ''}
              onChange={(e) => handleParamChange('n', e.target.value)}
              min="1"
              step="1"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.multinomial.probabilities_label')}</label>
            <input 
              type="text" 
              className="sim-input"
              value={config.parameters.probabilities || ''}
              onChange={(e) => onChange({
                parameters: {
                  ...config.parameters,
                  probabilities: e.target.value
                }
              })}
              placeholder="0.2, 0.5, 0.3"
            />
          </div>
        </>
      )}

      {config.distribution === 'discrete_uniform' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.discrete_uniform.a_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.min ?? ''}
              onChange={(e) => handleParamChange('min', e.target.value)}
              step="1"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.discrete_uniform.b_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.max ?? ''}
              onChange={(e) => handleParamChange('max', e.target.value)}
              step="1"
            />
          </div>
        </>
      )}

      {config.distribution === 'skellam' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.skellam.mu1_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.mu1 ?? ''}
              onChange={(e) => handleParamChange('mu1', e.target.value)}
              min="0.0001"
              step="any"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.skellam.mu2_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.mu2 ?? ''}
              onChange={(e) => handleParamChange('mu2', e.target.value)}
              min="0.0001"
              step="any"
            />
          </div>
        </>
      )}

      {config.distribution === 'beta' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.beta.alpha_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.alpha ?? ''}
              onChange={(e) => handleParamChange('alpha', e.target.value)}
              min="0.0001"
              step="any"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.beta.beta_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.beta ?? ''}
              onChange={(e) => handleParamChange('beta', e.target.value)}
              min="0.0001"
              step="any"
            />
          </div>
        </>
      )}

      {(config.distribution === 'chi_square' || config.distribution === 't_distribution') && (
        <div className="sim-form-group">
          <label className="sim-label">
            {config.distribution === 'chi_square' 
              ? t('distributions.chi_square.df_label') 
              : t('distributions.student_t.df_label')}
          </label>
          <input 
            type="number" 
            className="sim-input"
            value={config.parameters.df ?? ''}
            onChange={(e) => handleParamChange('df', e.target.value)}
            min="0.0001"
            step="any"
          />
        </div>
      )}

      {config.distribution === 'f_distribution' && (
        <>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.f_distribution.d1_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.df1 ?? ''}
              onChange={(e) => handleParamChange('df1', e.target.value)}
              min="0.0001"
              step="any"
            />
          </div>
          <div className="sim-form-group">
            <label className="sim-label">{t('distributions.f_distribution.d2_label')}</label>
            <input 
              type="number" 
              className="sim-input"
              value={config.parameters.df2 ?? ''}
              onChange={(e) => handleParamChange('df2', e.target.value)}
              min="0.0001"
              step="any"
            />
          </div>
        </>
      )}
    </>
  );
};
