import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { ResultCard } from '../../../../components/ui/ResultCard';
import { SegmentedControl } from '../../../../components/ui/SegmentedControl';
import { normalCDF, normalInterval, normalPDF, normalQuantile } from '../../../../lib/math/distributions';
import { ReportActions } from '../../../../components/ui/ReportActions';

type CalcType = 'less' | 'greater' | 'between';

export const NormalCalculator: React.FC = () => {
  const { t, i18n } = useTranslation();

  const [meanStr, setMeanStr] = useState<string>('0');//parantez içindekiler default değer
  const [sdStr, setSdStr] = useState<string>('1');
  const [calcType, setCalcType] = useState<CalcType>('less');

  const [calcMode, setCalcMode] = useState<'value' | 'probability'>('value');
  const [pStr, setPStr] = useState<string>('0.5');

  const [xStr, setXStr] = useState<string>('0');
  const [x1Str, setX1Str] = useState<string>('-1');
  const [x2Str, setX2Str] = useState<string>('1');

  const [graphType, setGraphType] = useState<'pdf' | 'cdf'>('pdf');

  const mean = parseFloat(meanStr);
  const sd = parseFloat(sdStr);
  const x = parseFloat(xStr);
  const x1 = parseFloat(x1Str);
  const x2 = parseFloat(x2Str);
  const p = parseFloat(pStr);

  const isMeanTooHigh = Math.abs(mean) > 100000;
  const isSdTooHigh = sd > 100000 || sd < 0.0001;
  const isXTooHigh = Math.abs(x) > 100000;
  const isX1TooHigh = Math.abs(x1) > 100000;
  const isX2TooHigh = Math.abs(x2) > 100000;

  const isParamTooHigh = isMeanTooHigh || isSdTooHigh || isXTooHigh || isX1TooHigh || isX2TooHigh;

  const isValidParams = !isNaN(mean) && !isNaN(sd) && sd > 0 && !isMeanTooHigh && !isSdTooHigh;

  const isValidP = !isNaN(p) && p > 0 && p < 1;

  const isValidCalc = useMemo(() => {
    if (calcMode === 'probability') return isValidP;
    if (calcType === 'between') {
      return !isNaN(x1) && !isNaN(x2) && x1 < x2 && !isX1TooHigh && !isX2TooHigh;
    }
    return !isNaN(x) && !isXTooHigh;
  }, [calcMode, isValidP, calcType, x, x1, x2, isXTooHigh, isX1TooHigh, isX2TooHigh]);

  const results = useMemo(() => {
    if (!isValidParams || !isValidCalc) return null;

    // generate curve points (-4sd to +4sd)
    const minGraphX = mean - 4 * sd;
    const maxGraphX = mean + 4 * sd;
    const step = (maxGraphX - minGraphX) / 100;

    let probability = 0;
    let computedX: number | null = null;
    let computedX1: number | null = null;
    let computedX2: number | null = null;
    let actualX = x;
    let actualX1 = x1;
    let actualX2 = x2;

    if (calcMode === 'probability') {
      if (calcType === 'between') {
        const lowerP = (1 - p) / 2;
        const upperP = 1 - lowerP;
        computedX1 = normalQuantile(lowerP, mean, sd);
        computedX2 = normalQuantile(upperP, mean, sd);
        probability = p;
        actualX1 = computedX1;
        actualX2 = computedX2;
      } else {
        const targetP = calcType === 'greater' ? 1 - p : p;
        computedX = normalQuantile(targetP, mean, sd);
        probability = p;
        actualX = computedX;
      }
    } else {
      if (calcType === 'less') {
        probability = normalCDF(x, mean, sd);
      } else if (calcType === 'greater') {
        probability = 1 - normalCDF(x, mean, sd);
      } else if (calcType === 'between') {
        probability = normalInterval(x1, x2, mean, sd);
      }
    }

    const graphData = [];
    for (let i = 0; i <= 100; i++) {
      const currentX = minGraphX + i * step;
      const pdf = normalPDF(currentX, mean, sd);
      const cdf = normalCDF(currentX, mean, sd);

      let isShaded = false;
      if (calcType === 'less') isShaded = currentX <= actualX;
      else if (calcType === 'greater') isShaded = currentX >= actualX;
      else if (calcType === 'between') isShaded = currentX >= actualX1 && currentX <= actualX2;

      graphData.push({
        x: currentX,
        pdf,
        cdf,
        shadedPdf: isShaded ? pdf : 0 // for drawing the shaded area
      });
    }

    return { probability, computedX, computedX1, computedX2, actualX, actualX1, actualX2, graphData };
  }, [mean, sd, isValidParams, isValidCalc, calcMode, p, calcType, x, x1, x2]);

  const getReportConfig = (locale: 'tr' | 'en') => {
    if (!results) return null;
    const tr = i18n.getFixedT(locale);
    return {
      title: tr('app.title'),
      distributionName: tr('distributions.normal.title'),
      parameters: {
        [tr('distributions.normal.mean_label')]: mean,
        [tr('distributions.normal.sd_label')]: sd,
        [tr('distributions.common.mode')]: calcMode === 'value' ? tr('distributions.common.mode_value') : tr('distributions.common.mode_probability'),
        [tr('distributions.normal.calc_type')]: calcType === 'less' ? tr('distributions.normal.calc_less_than') : calcType === 'greater' ? tr('distributions.normal.calc_greater_than') : tr('distributions.normal.calc_between'),
        ...(calcMode === 'value' ? {
          [calcType === 'between' ? tr('distributions.normal.x1_label') : tr('distributions.normal.x_label')]: calcType === 'between' ? x1 : x,
          ...(calcType === 'between' ? { [tr('distributions.normal.x2_label')]: x2 } : {})
        } : {
          [tr('distributions.common.input_p')]: p
        })
      },
      results: {
        ...(calcMode === 'value' ? {
          [tr('distributions.common.z_score')]: ((x - mean) / sd).toFixed(4),
          [tr('distributions.common.probability')]: results.probability.toFixed(6)
        } : {
          ...(calcType === 'between' ? {
            [tr('distributions.normal.x1_label')]: results.computedX1!.toFixed(4),
            [tr('distributions.normal.x2_label')]: results.computedX2!.toFixed(4),
          } : {
            [tr('distributions.common.result_xValue')]: results.computedX!.toFixed(4)
          }),
        })
      }
    };
  };

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      <div className="card mb-6" style={{ marginBottom: 'var(--space-6)' }}>
        <h2 className="card-title" style={{ fontSize: 'var(--font-size-2xl)' }}>{t('distributions.normal.title')}</h2>
        <p className="text-muted mb-6" style={{ marginBottom: 'var(--space-6)' }}>{t('distributions.normal.description')}</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
              {t('distributions.normal.mean_label')}
            </label>
            <input
              type="number"
              step="any"
              style={{ width: '100%', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              placeholder={t('distributions.normal.mean_placeholder')}
              value={meanStr}
              onChange={(e) => setMeanStr(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
              {t('distributions.normal.sd_label')}
            </label>
            <input
              type="number"
              step="any"
              min="0.0001"
              style={{ width: '100%', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              placeholder={t('distributions.normal.sd_placeholder')}
              value={sdStr}
              onChange={(e) => setSdStr(e.target.value)}
            />
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
              {t('distributions.common.mode')}
            </label>
            <SegmentedControl
              fullWidth
              value={calcMode}
              onChange={(val) => {
                const newMode = val as 'value' | 'probability';
                setCalcMode(newMode);
              }}
              options={[
                { label: t('distributions.common.mode_value'), value: 'value' },
                { label: t('distributions.common.mode_probability'), value: 'probability' }
              ]}
            />
          </div>

          <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
            {t('distributions.normal.calc_type')}
          </label>
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <SegmentedControl
              fullWidth
              value={calcType}
              onChange={(val) => setCalcType(val)}
              options={[
                { label: t('distributions.normal.calc_less_than'), value: 'less' },
                { label: t('distributions.normal.calc_greater_than'), value: 'greater' },
                { label: t('distributions.normal.calc_between'), value: 'between' }
              ]}
            />
          </div>

          {calcMode === 'value' ? (
            <div>
              {calcType !== 'between' ? (
                <div style={{ flex: '1', minWidth: '250px' }}>
                  <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                    {t('distributions.normal.x_label')}
                  </label>
                  <input
                    type="number"
                    step="any"
                    style={{ width: '100%', maxWidth: '49.15%', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                    value={xStr}
                    onChange={(e) => setXStr(e.target.value)}
                  />
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1', minWidth: '49%' }}>
                    <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                      {t('distributions.normal.x1_label')}
                    </label>
                    <input
                      type="number"
                      step="any"
                      style={{ width: '100%', maxWidth: '100%', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                      value={x1Str}
                      onChange={(e) => setX1Str(e.target.value)}
                    />
                  </div>
                  <div style={{ flex: '1', minWidth: '150px' }}>
                    <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                      {t('distributions.normal.x2_label')}
                    </label>
                    <input
                      type="number"
                      step="any"
                      style={{ width: '100%', maxWidth: '100%', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                      value={x2Str}
                      onChange={(e) => setX2Str(e.target.value)}
                    />
                  </div>
                </div>
              )}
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
                style={{ width: '100%', maxWidth: '49.15%', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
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

        {isParamTooHigh && (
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

            {calcMode === 'value' ? (
              <>
                {(calcType === 'less' || calcType === 'greater') && (
                  <ResultCard
                    title={t('distributions.common.z_score')}
                    value={(x - mean) / sd}
                    description={t('distributions.common.z_score_desc')}
                  />
                )}

                <ResultCard
                  title={calcType === 'less' ? `P(X ≤ ${x})` : calcType === 'greater' ? `P(X > ${x})` : `P(${x1} ≤ X ≤ ${x2})`}
                  value={results.probability}
                  description={t('distributions.common.probability')}
                  highlight
                />
              </>
            ) : (
              <>
                {calcType === 'between' ? (
                  <ResultCard
                    title={`P(X₁ ≤ X ≤ X₂) = ${p}`}
                    value={`[${results.computedX1!.toFixed(4)}, ${results.computedX2!.toFixed(4)}]`}
                    description={t('distributions.common.result_xValue')}
                    highlight
                  />
                ) : (
                  <ResultCard
                    title={calcType === 'less' ? `P(X ≤ ${results.computedX!.toFixed(4)}) ≈ ${p}` : `P(X > ${results.computedX!.toFixed(4)}) ≈ ${p}`}
                    value={results.computedX!}
                    description={t('distributions.common.result_xValue')}
                    highlight
                  />
                )}
              </>
            )}

            <div style={{ marginTop: 'auto', paddingTop: 'var(--space-4)' }}>
              <ReportActions
                configBuilder={getReportConfig}
                chartElementId="normal-chart-container"
                renderChart={(tLocal, isCaptureMode) => (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={results.graphData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                      <XAxis
                        dataKey="x"
                        type="number"
                        domain={['dataMin', 'dataMax']}
                        tickFormatter={(val) => val.toFixed(1)}
                        label={{ value: tLocal('distributions.common.x_value'), position: 'insideBottom', offset: -10 }}
                      />
                      <YAxis
                        label={{ value: graphType === 'pdf' ? tLocal('distributions.common.prob_density') : tLocal('distributions.common.cumulative_func'), angle: -90, position: 'insideLeft', offset: -10 }}
                        tickFormatter={(val) => val.toFixed(3)}
                        domain={graphType === 'cdf' ? [0, 1] : ['auto', 'auto']}
                      />
                      <Tooltip
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        formatter={(value: any) => [typeof value === 'number' ? value.toFixed(6) : value, graphType === 'pdf' ? tLocal('distributions.common.density_pdf') : tLocal('distributions.common.cumulative_cdf')]}
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        labelFormatter={(label: any) => `X = ${typeof label === 'number' ? label.toFixed(2) : label}`}
                      />

                      {/* Invisible area for full curve base */}
                      <Area
                        isAnimationActive={!isCaptureMode}
                        type="monotone"
                        dataKey={graphType === 'pdf' ? "pdf" : "cdf"}
                        stroke="var(--color-primary)"
                        fill={graphType === 'pdf' ? 'none' : 'var(--color-primary)'}
                        fillOpacity={graphType === 'pdf' ? 0 : 0.1}
                        strokeWidth={2}
                      />

                      {/* Shaded Area */}
                      {graphType === 'pdf' && (
                        <Area
                          isAnimationActive={!isCaptureMode}
                          type="monotone"
                          dataKey="shadedPdf"
                          stroke="none"
                          fill="var(--color-secondary)"
                          fillOpacity={0.6}
                        />
                      )}

                      {(calcType === 'less' || calcType === 'greater') && <ReferenceLine x={results.actualX} stroke="var(--color-error)" strokeDasharray="3 3" />}
                      {calcType === 'between' && (
                        <>
                          <ReferenceLine x={results.actualX1} stroke="var(--color-error)" strokeDasharray="3 3" />
                          <ReferenceLine x={results.actualX2} stroke="var(--color-error)" strokeDasharray="3 3" />
                        </>
                      )}
                      <ReferenceLine x={mean} stroke="var(--color-text-muted)" strokeDasharray="3 3" label={tLocal('distributions.common.middle')} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              />
            </div>
          </div>

          <div className="card" style={{ flex: '2 1 500px', padding: 'var(--space-4)', minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
              <h3 style={{ margin: 0 }}>{t('distributions.common.graph_title')}</h3>

              {/* Graph Toggle Switch (Pill Style) */}
              <SegmentedControl
                value={graphType}
                onChange={(val) => setGraphType(val)}
                options={[
                  { label: t('distributions.common.graph_type_pdf'), value: 'pdf' },
                  { label: t('distributions.common.graph_type_cdf'), value: 'cdf' }
                ]}
              />
            </div>

            <div style={{ width: '100%', height: '400px' }} id="normal-chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={results.graphData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <XAxis
                    dataKey="x"
                    type="number"
                    domain={['dataMin', 'dataMax']}
                    tickFormatter={(val) => val.toFixed(1)}
                    label={{ value: t('distributions.common.x_value'), position: 'insideBottom', offset: -10 }}
                  />
                  <YAxis
                    label={{ value: graphType === 'pdf' ? t('distributions.common.prob_density') : t('distributions.common.cumulative_func'), angle: -90, position: 'insideLeft', offset: -10 }}
                    tickFormatter={(val) => val.toFixed(3)}
                    domain={graphType === 'cdf' ? [0, 1] : ['auto', 'auto']}
                  />
                  <Tooltip
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => [typeof value === 'number' ? value.toFixed(6) : value, graphType === 'pdf' ? t('distributions.common.density_pdf') : t('distributions.common.cumulative_cdf')]}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    labelFormatter={(label: any) => `X = ${typeof label === 'number' ? label.toFixed(2) : label}`}
                  />

                  {/* Invisible area for full curve base */}
                  <Area
                    type="monotone"
                    dataKey={graphType === 'pdf' ? "pdf" : "cdf"}
                    stroke="var(--color-primary)"
                    fill={graphType === 'pdf' ? 'none' : 'var(--color-primary)'}
                    fillOpacity={graphType === 'pdf' ? 0 : 0.1}
                    strokeWidth={2}
                  />

                  {/* Shaded Area */}
                  {graphType === 'pdf' && (
                    <Area
                      type="monotone"
                      dataKey="shadedPdf"
                      stroke="none"
                      fill="var(--color-secondary)"
                      fillOpacity={0.6}
                    />
                  )}

                  {(calcType === 'less' || calcType === 'greater') && <ReferenceLine x={results.actualX} stroke="var(--color-error)" strokeDasharray="3 3" />}
                  {calcType === 'between' && (
                    <>
                      <ReferenceLine x={results.actualX1} stroke="var(--color-error)" strokeDasharray="3 3" />
                      <ReferenceLine x={results.actualX2} stroke="var(--color-error)" strokeDasharray="3 3" />
                    </>
                  )}
                  <ReferenceLine x={mean} stroke="var(--color-text-muted)" strokeDasharray="3 3" label={t('distributions.common.middle')} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-muted text-center" style={{ fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-4)' }}>
              {graphType === 'pdf' ?
                t('distributions.common.normal_graph_desc_pdf', { prob: (results.probability * 100).toFixed(2) }) :
                t('distributions.common.normal_graph_desc_cdf')
              }
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
