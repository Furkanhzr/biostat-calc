import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Cell } from 'recharts';
import { ResultCard } from '../../../../components/ui/ResultCard';
import { SegmentedControl } from '../../../../components/ui/SegmentedControl';
import { poissonCDF, poissonPMF, poissonQuantile } from '../../../../lib/math/distributions';
import { ReportActions } from '../../../../components/ui/ReportActions';

export const PoissonCalculator: React.FC = () => {
  const { t, i18n } = useTranslation();

  const [lambdaStr, setLambdaStr] = useState<string>('2.5');
  const [targetXStr, setTargetXStr] = useState<string>('3');
  
  const [calcMode, setCalcMode] = useState<'value' | 'probability'>('value');
  const [calcTypeValue, setCalcTypeValue] = useState<'exact' | 'less' | 'greater'>('exact');
  const [calcTypeProb, setCalcTypeProb] = useState<'less' | 'greater'>('less');
  const [pStr, setPStr] = useState<string>('0.5');

  const [graphType, setGraphType] = useState<'pmf' | 'cdf'>('pmf');

  const lambda = parseFloat(lambdaStr);
  const targetX = parseInt(targetXStr, 10);
  const p = parseFloat(pStr);

  const isLambdaTooHigh = lambda > 1000;
  const isXTooHigh = targetX > 5000;

  const isValidLambda = !isNaN(lambda) && lambda > 0 && !isLambdaTooHigh;
  const isValidX = !isNaN(targetX) && targetX >= 0 && !isXTooHigh;
  const isValidP = !isNaN(p) && p > 0 && p < 1;

  // Calculate results mapped to React state
  const results = useMemo(() => {
    if (!isValidLambda) return null;

    let pmfVal = null;
    let cdfVal = null;
    let greaterVal = null;
    let computedX: number | null = null;
    let actualTarget = targetX;

    if (calcMode === 'probability') {
      if (isValidP) {
        const targetP = calcTypeProb === 'greater' ? 1 - p : p;
        computedX = poissonQuantile(targetP, lambda);
        actualTarget = computedX;
      }
    }

    const isValidActualX = calcMode === 'value' ? isValidX : isValidP;

    const maxGraphX = Math.max(15, Math.ceil(lambda + 4 * Math.sqrt(lambda)), isValidActualX ? actualTarget + 2 : 0);
    const graphData = [];

    let currentCdf = 0;

    for (let i = 0; i <= maxGraphX; i++) {
      const pmf = poissonPMF(i, lambda);
      currentCdf += pmf;

      let isTarget = false;
      if (isValidActualX) {
        if (calcMode === 'probability') {
          // 'greater' means P(X > x), so Shade all bars strictly greater than actualTarget
          isTarget = calcTypeProb === 'less' ? i <= actualTarget : i > actualTarget;
        } else {
          if (calcTypeValue === 'exact') isTarget = i === actualTarget;
          else if (calcTypeValue === 'less') isTarget = i <= actualTarget;
          else if (calcTypeValue === 'greater') isTarget = i > actualTarget;
        }
      }

      graphData.push({
        x: i,
        probability: pmf,
        cumulative: currentCdf,
        isTarget
      });
    }

    if (isValidActualX) {
      pmfVal = poissonPMF(actualTarget, lambda);
      cdfVal = poissonCDF(actualTarget, lambda);
      greaterVal = 1 - cdfVal;
    }

    return {
      expected: lambda,
      variance: lambda,
      pmfTarget: pmfVal,
      cdfTarget: cdfVal,
      greaterTarget: greaterVal,
      computedX,
      actualTarget,
      isValidActualX,
      graphData
    };
  }, [lambda, targetX, p, calcMode, calcTypeProb, calcTypeValue, isValidLambda, isValidX, isValidP]);

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      <div className="card mb-6" style={{ marginBottom: 'var(--space-6)' }}>
        <h2 className="card-title" style={{ fontSize: 'var(--font-size-2xl)' }}>{t('distributions.poisson.title')}</h2>
        <p className="text-muted mb-6" style={{ marginBottom: 'var(--space-6)' }}>{t('distributions.poisson.description')}</p>

        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
          <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
            {t('distributions.common.mode')}
          </label>
          <SegmentedControl
            fullWidth
            value={calcMode}
            onChange={(val) => setCalcMode(val as 'value' | 'probability')}
            options={[
              { label: t('distributions.common.mode_value'), value: 'value' },
              { label: t('distributions.common.mode_probability'), value: 'probability' }
            ]}
          />
        </div>

        {calcMode === 'probability' ? (
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
              {t('distributions.normal.calc_type')}
            </label>
            <SegmentedControl
              fullWidth
              value={calcTypeProb}
              onChange={(val) => setCalcTypeProb(val as 'less' | 'greater')}
              options={[
                { label: t('distributions.normal.calc_less_than'), value: 'less' },
                { label: t('distributions.normal.calc_greater_than'), value: 'greater' }
              ]}
            />
          </div>
        ) : (
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
              {t('distributions.normal.calc_type')}
            </label>
            <SegmentedControl
              fullWidth
              value={calcTypeValue}
              onChange={(val) => setCalcTypeValue(val as 'exact' | 'less' | 'greater')}
              options={[
                { label: t('distributions.common.calc_exact', 'Exact Probability'), value: 'exact' },
                { label: t('distributions.normal.calc_less_than'), value: 'less' },
                { label: t('distributions.normal.calc_greater_than'), value: 'greater' }
              ]}
            />
          </div>
        )}

        <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          <div style={{ flex: '1', minWidth: '250px' }}>
            <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
              {t('distributions.poisson.lambda_label')}
            </label>
            <input
              type="number"
              step="0.01"
              style={{ width: '100%', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              placeholder={t('distributions.poisson.lambda_placeholder')}
              value={lambdaStr}
              onChange={(e) => setLambdaStr(e.target.value)}
            />
          </div>

          {calcMode === 'value' ? (
            <div style={{ flex: '1', minWidth: '250px' }}>
              <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                {t('distributions.poisson.target_x_label')}
              </label>
              <input
                type="number"
                step="1"
                min="0"
                style={{ width: '100%', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                placeholder={t('distributions.poisson.target_x_placeholder')}
                value={targetXStr}
                onChange={(e) => setTargetXStr(e.target.value)}
              />
            </div>
          ) : (
            <div style={{ flex: '1', minWidth: '250px' }}>
              <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                {t('distributions.common.input_p')}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                style={{ width: '100%', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                value={pStr}
                onChange={(e) => setPStr(e.target.value)}
              />
              {!isValidP && pStr !== '' && (
                <div style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-2)' }}>
                  {t('distributions.common.errors_invalidProbability')}
                </div>
              )}
            </div>
          )}
        </div>

        {(isLambdaTooHigh || isXTooHigh) && (
          <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3)', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-error)', border: '1px solid var(--color-error)', borderRadius: 'var(--radius-md)' }}>
            {t('distributions.common.error_max_limit')}
          </div>
        )}
      </div>

      {results && (
        <div style={{ display: 'flex', flexWrap: 'wrap-reverse', gap: 'var(--space-6)' }}>
          {/* Results Sidebar */}
          <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <h3 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)' }}>
              {t('distributions.common.results')}
            </h3>

            <ResultCard title={t('distributions.common.expected_value')} value={results.expected} />
            <ResultCard title={t('distributions.common.variance')} value={results.variance} />

            {results.isValidActualX && (
              <div>
                {calcMode === 'probability' && (
                  <ResultCard
                    title={calcTypeProb === 'less' ? `P(X ≤ x) uyan X` : `P(X > x) uyan X`}
                    value={results.computedX!}
                    description={t('distributions.common.result_xValue')}
                    highlight
                  />
                )}
                <ResultCard
                  title={`P(X = ${results.actualTarget})`}
                  value={results.pmfTarget!}
                  description={t('distributions.common.exact_prob')}
                  highlight={calcMode === 'value' && calcTypeValue === 'exact'}
                />
                <ResultCard
                  title={`P(X ≤ ${results.actualTarget})`}
                  value={results.cdfTarget!}
                  description={t('distributions.common.cumulative_prob_cdf')}
                  highlight={(calcMode === 'value' && calcTypeValue === 'less') || (calcMode === 'probability' && calcTypeProb === 'less')}
                />
                <ResultCard
                  title={`P(X > ${results.actualTarget})`}
                  value={results.greaterTarget!}
                  description={t('distributions.common.exceeding_prob')}
                  highlight={(calcMode === 'value' && calcTypeValue === 'greater') || (calcMode === 'probability' && calcTypeProb === 'greater')}
                />
              </div>
            )}
            
            <div style={{ marginTop: 'auto', paddingTop: 'var(--space-4)' }}>
              <ReportActions configBuilder={(locale) => {
                const tr = i18n.getFixedT(locale);
                return {
                  title: tr('app.title'),
                  distributionName: tr('distributions.poisson.title'),
                  parameters: {
                    [tr('distributions.poisson.lambda_label')]: lambda,
                    [tr('distributions.common.mode')]: calcMode === 'value' ? tr('distributions.common.mode_value') : tr('distributions.common.mode_probability'),
                    ...(calcMode === 'value' ? {
                      [tr('distributions.poisson.target_x_label')]: targetX,
                      [tr('distributions.normal.calc_type')]: calcTypeValue === 'exact' ? tr('distributions.common.calc_exact') : calcTypeValue === 'less' ? tr('distributions.normal.calc_less_than') : tr('distributions.normal.calc_greater_than')
                    } : {
                      [tr('distributions.common.input_p')]: p,
                      [tr('distributions.normal.calc_type')]: calcTypeProb === 'less' ? tr('distributions.normal.calc_less_than') : tr('distributions.normal.calc_greater_than')
                    })
                  },
                  results: {
                    [tr('distributions.common.expected_value')]: results.expected.toFixed(4),
                    [tr('distributions.common.variance')]: results.variance.toFixed(4),
                    ...(calcMode === 'probability' ? {
                      [tr('distributions.common.result_xValue')]: results.computedX!.toFixed(4)
                    } : {
                      ...(calcTypeValue === 'exact' && results.pmfTarget != null ? { [tr('distributions.common.exact_prob')]: results.pmfTarget!.toFixed(6) } : {}),
                      ...(calcTypeValue === 'less' && results.cdfTarget != null ? { [tr('distributions.common.cumulative_prob_cdf')]: results.cdfTarget!.toFixed(6) } : {}),
                      ...(calcTypeValue === 'greater' && results.greaterTarget != null ? { [tr('distributions.common.exceeding_prob')]: results.greaterTarget!.toFixed(6) } : {})
                    })
                  }
                };
              }} chartElementId="poisson-chart-container" renderChart={(tLocal, isCaptureMode) => (
                  <ResponsiveContainer width="100%" height="100%">
                                  <BarChart data={results.graphData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                                    <XAxis
                                      dataKey="x"
                                      label={{ value: tLocal('distributions.common.poisson_x_label'), position: 'insideBottom', offset: -10 }}
                                      tick={{ fontSize: 12 }}
                                    />
                                    <YAxis
                                      label={{ value: graphType === 'pmf' ? tLocal('distributions.common.poisson_y_label_pmf') : tLocal('distributions.common.poisson_y_label_cdf'), angle: -90, position: 'insideLeft' }}
                                      tick={{ fontSize: 12 }}
                                      domain={graphType === 'cdf' ? [0, 1] : ['auto', 'auto']}
                                    />
                                    <Tooltip
                                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                      formatter={(value: any) => [typeof value === 'number' ? value.toFixed(6) : value, graphType === 'pmf' ? 'PMF' : 'CDF']}
                                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                      labelFormatter={(label: any) => `X = ${label}`}
                                    />
                                    <Bar
                                      isAnimationActive={!isCaptureMode}
                                      dataKey={graphType === 'pmf' ? "probability" : "cumulative"}
                                      fill="var(--color-primary)"
                                      radius={[4, 4, 0, 0]}
                                    >
                                      {results.graphData.map((entry, index) => (
                                        <Cell
                                          key={`cell-${index}`}
                                          fill={entry.isTarget ? 'var(--color-secondary)' : 'var(--color-primary)'}
                                        />
                                      ))}
                                    </Bar>
                                    {results.isValidActualX && (
                                      <ReferenceLine x={results.actualTarget} stroke="var(--color-secondary)" strokeDasharray="3 3" />
                                    )}
                                  </BarChart>
                                </ResponsiveContainer>
                )}
              />
            </div>
          </div>

          {/* Graph Section */}
          <div className="card" style={{ flex: '2 1 500px', padding: 'var(--space-4)', minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
              <h3 style={{ margin: 0 }}>{t('distributions.common.graph_title')}</h3>

              {/* Graph Toggle Switch (Pill Style) */}
              <div style={{ display: 'flex', background: 'var(--color-bg-hover)', borderRadius: '999px', padding: '4px', border: '1px solid var(--color-border)' }}>
                <button
                  onClick={() => setGraphType('pmf')}
                  style={{
                    padding: 'var(--space-2) var(--space-5)',
                    border: 'none',
                    background: graphType === 'pmf' ? 'var(--color-primary)' : 'transparent',
                    color: graphType === 'pmf' ? 'white' : 'var(--color-text-muted)',
                    borderRadius: '999px',
                    boxShadow: graphType === 'pmf' ? '0 2px 4px rgba(0,0,0,0.15)' : 'none',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: 'var(--font-size-sm)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {t('distributions.common.graph_type_pmf')}
                </button>
                <button
                  onClick={() => setGraphType('cdf')}
                  style={{
                    padding: 'var(--space-2) var(--space-5)',
                    border: 'none',
                    background: graphType === 'cdf' ? 'var(--color-primary)' : 'transparent',
                    color: graphType === 'cdf' ? 'white' : 'var(--color-text-muted)',
                    borderRadius: '999px',
                    boxShadow: graphType === 'cdf' ? '0 2px 4px rgba(0,0,0,0.15)' : 'none',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: 'var(--font-size-sm)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {t('distributions.common.graph_type_cdf')}
                </button>
              </div>
            </div>

            <div style={{ width: '100%', height: '400px' }} id="poisson-chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={results.graphData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <XAxis
                    dataKey="x"
                    label={{ value: t('distributions.common.poisson_x_label'), position: 'insideBottom', offset: -10 }}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    label={{ value: graphType === 'pmf' ? t('distributions.common.poisson_y_label_pmf') : t('distributions.common.poisson_y_label_cdf'), angle: -90, position: 'insideLeft' }}
                    tick={{ fontSize: 12 }}
                    domain={graphType === 'cdf' ? [0, 1] : ['auto', 'auto']}
                  />
                  <Tooltip
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => [typeof value === 'number' ? value.toFixed(6) : value, graphType === 'pmf' ? 'PMF' : 'CDF']}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    labelFormatter={(label: any) => `X = ${label}`}
                  />
                  <Bar
                    dataKey={graphType === 'pmf' ? "probability" : "cumulative"}
                    fill="var(--color-primary)"
                    radius={[4, 4, 0, 0]}
                  >
                    {results.graphData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.isTarget ? 'var(--color-secondary)' : 'var(--color-primary)'}
                      />
                    ))}
                  </Bar>
                  {results.isValidActualX && (
                    <ReferenceLine x={results.actualTarget} stroke="var(--color-secondary)" strokeDasharray="3 3" />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-muted text-center" style={{ fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-4)' }}>
              {graphType === 'pmf' ? t('distributions.common.poisson_graph_desc_pmf') : t('distributions.common.poisson_graph_desc_cdf')} {results.isValidActualX && t('distributions.common.poisson_target_highlight', { target: results.actualTarget })}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
