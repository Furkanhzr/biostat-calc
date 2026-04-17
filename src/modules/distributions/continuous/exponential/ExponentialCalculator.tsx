import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import { ResultCard } from '../../../../components/ui/ResultCard';
import { SegmentedControl } from '../../../../components/ui/SegmentedControl';
import {
  exponentialCDF,
  exponentialExpectedValue,
  exponentialInterval,
  exponentialPDF,
  exponentialQuantile,
  exponentialVariance
} from '../../../../lib/math/distributions';
import { ReportActions } from '../../../../components/ui/ReportActions';

type CalcType = 'less' | 'greater' | 'between';

export const ExponentialCalculator: React.FC = () => {
  const { t, i18n } = useTranslation();

  const [lambdaStr, setLambdaStr] = useState<string>('1.5');
  const [calcType, setCalcType] = useState<CalcType>('less');

  const [calcMode, setCalcMode] = useState<'value' | 'probability'>('value');
  const [pStr, setPStr] = useState<string>('0.5');

  const [xStr, setXStr] = useState<string>('1');
  const [x1Str, setX1Str] = useState<string>('0.5');
  const [x2Str, setX2Str] = useState<string>('2');

  const [graphType, setGraphType] = useState<'pdf' | 'cdf'>('pdf');

  const lambda = parseFloat(lambdaStr);
  const p = parseFloat(pStr);
  const x = parseFloat(xStr);
  const x1 = parseFloat(x1Str);
  const x2 = parseFloat(x2Str);

  const isLambdaTooHigh = lambda > 1000 || (lambda > 0 && lambda < 0.000001);
  const isXTooHigh = x > 100000 || x < 0;
  const isX1TooHigh = x1 > 100000 || x1 < 0;
  const isX2TooHigh = x2 > 100000 || x2 < 0;

  const isParamTooHigh = isLambdaTooHigh || isXTooHigh || isX1TooHigh || isX2TooHigh;

  const isValidLambda = !isNaN(lambda) && lambda > 0 && !isLambdaTooHigh;
  const isValidP = !isNaN(p) && p > 0 && p < 1;

  const isValidCalc = useMemo(() => {
    if (calcMode === 'probability') return isValidP;

    if (calcType === 'between') {
      return (
        !isNaN(x1) &&
        !isNaN(x2) &&
        x1 >= 0 &&
        x2 >= 0 &&
        x1 < x2 &&
        !isX1TooHigh &&
        !isX2TooHigh
      );
    }

    return !isNaN(x) && x >= 0 && !isXTooHigh;
  }, [calcMode, isValidP, calcType, x, x1, x2, isXTooHigh, isX1TooHigh, isX2TooHigh]);

  const results = useMemo(() => {
    if (!isValidLambda || !isValidCalc) return null;

    const mean = exponentialExpectedValue(lambda);
    const variance = exponentialVariance(lambda);
    const sd = Math.sqrt(variance);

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
        computedX1 = exponentialQuantile(lowerP, lambda);
        computedX2 = exponentialQuantile(upperP, lambda);
        probability = p;
        actualX1 = computedX1;
        actualX2 = computedX2;
      } else {
        const targetP = calcType === 'greater' ? 1 - p : p;
        computedX = exponentialQuantile(targetP, lambda);
        probability = p;
        actualX = computedX;
      }
    } else {
      if (calcType === 'less') {
        probability = exponentialCDF(x, lambda);
      } else if (calcType === 'greater') {
        probability = 1 - exponentialCDF(x, lambda);
      } else {
        probability = exponentialInterval(x1, x2, lambda);
      }
    }

    const maxRelevantX =
      calcMode === 'probability'
        ? actualX
        : calcType === 'between'
          ? actualX2
          : actualX;

    const maxGraphX = Math.max(mean + 5 * sd, maxRelevantX * 1.3, 8 / lambda, 5);
    const step = maxGraphX / 120;

    const graphData = [];
    for (let i = 0; i <= 120; i++) {
      const currentX = i * step;
      const pdf = exponentialPDF(currentX, lambda);
      const cdf = exponentialCDF(currentX, lambda);

      let isShaded = false;
      if (calcType === 'less') isShaded = currentX <= actualX;
      else if (calcType === 'greater') isShaded = currentX >= actualX;
      else if (calcType === 'between') isShaded = currentX >= actualX1 && currentX <= actualX2;

      graphData.push({
        x: currentX,
        pdf,
        cdf,
        shadedPdf: isShaded ? pdf : 0
      });
    }

    return {
      probability,
      computedX,
      computedX1,
      computedX2,
      actualX,
      actualX1,
      actualX2,
      expected: mean,
      variance,
      graphData
    };
  }, [lambda, p, calcMode, calcType, x, x1, x2, isValidLambda, isValidCalc]);

  const getReportConfig = (locale: 'tr' | 'en') => {
    if (!results) return null;
    const tr = i18n.getFixedT(locale);
    return {
      title: tr('app.title'),
      distributionName: tr('distributions.exponential.title'),
      parameters: {
        [tr('distributions.exponential.lambda_label')]: lambda,
        [tr('distributions.common.mode')]: calcMode === 'value' ? tr('distributions.common.mode_value') : tr('distributions.common.mode_probability'),
        [tr('distributions.exponential.calc_type')]: calcType === 'less' ? tr('distributions.exponential.calc_less_than') : calcType === 'greater' ? tr('distributions.exponential.calc_greater_than') : tr('distributions.exponential.calc_between'),
        ...(calcMode === 'value'
          ? (calcType === 'between'
            ? { [tr('distributions.exponential.x1_label')]: x1, [tr('distributions.exponential.x2_label')]: x2 }
            : { [tr('distributions.exponential.x_label')]: x })
          : { [tr('distributions.common.input_p')]: p }),
      },
      results: {
        [tr('distributions.common.expected_value')]: results.expected.toFixed(4),
        [tr('distributions.common.variance')]: results.variance.toFixed(4),
        ...(calcMode === 'value'
          ? { [tr('distributions.common.probability')]: results.probability.toFixed(6) }
          : (calcType === 'between'
            ? {
                [tr('distributions.exponential.x1_label')]: results.computedX1!.toFixed(4),
                [tr('distributions.exponential.x2_label')]: results.computedX2!.toFixed(4),
              }
            : { [tr('distributions.common.result_xValue')]: results.computedX!.toFixed(4) })),
      },
    };
  };

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      <div className="card mb-6" style={{ marginBottom: 'var(--space-6)' }}>
        <h2 className="card-title" style={{ fontSize: 'var(--font-size-2xl)' }}>
          {t('distributions.exponential.title')}
        </h2>
        <p className="text-muted mb-6" style={{ marginBottom: 'var(--space-6)' }}>
          {t('distributions.exponential.description')}
        </p>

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

        <div style={{ marginBottom: 'var(--space-4)' }}>
          <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
            {t('distributions.exponential.calc_type')}
          </label>

          <SegmentedControl
            fullWidth
            value={calcType}
            onChange={(val) => setCalcType(val as CalcType)}
            options={[
              { label: t('distributions.exponential.calc_less_than'), value: 'less' },
              { label: t('distributions.exponential.calc_greater_than'), value: 'greater' },
              { label: t('distributions.exponential.calc_between'), value: 'between' }
            ]}
          />
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          <div style={{ flex: '1', minWidth: '250px' }}>
            <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
              {t('distributions.exponential.lambda_label')}
            </label>
            <input
              type="number"
              step="any"
              min="0.000001"
              style={{
                width: '100%',
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)'
              }}
              placeholder={t('distributions.exponential.lambda_placeholder')}
              value={lambdaStr}
              onChange={(e) => setLambdaStr(e.target.value)}
            />
          </div>

          {calcMode === 'probability' ? (
            <div style={{ flex: '1', minWidth: '250px' }}>
              <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                {t('distributions.common.input_p')}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                style={{
                  width: '100%',
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)'
                }}
                value={pStr}
                onChange={(e) => setPStr(e.target.value)}
              />
              {!isValidP && pStr !== '' && (
                <div style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-2)' }}>
                  {t('distributions.common.errors_invalidProbability')}
                </div>
              )}
            </div>
          ) : calcType !== 'between' ? (
            <div style={{ flex: '1', minWidth: '250px' }}>
              <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                {t('distributions.exponential.x_label')}
              </label>
              <input
                type="number"
                step="any"
                min="0"
                style={{
                  width: '100%',
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)'
                }}
                value={xStr}
                onChange={(e) => setXStr(e.target.value)}
              />
            </div>
          ) : (
            <>
              <div style={{ flex: '1', minWidth: '250px' }}>
                <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                  {t('distributions.exponential.x1_label')}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  style={{
                    width: '100%',
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)'
                  }}
                  value={x1Str}
                  onChange={(e) => setX1Str(e.target.value)}
                />
              </div>

              <div style={{ flex: '1', minWidth: '250px' }}>
                <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                  {t('distributions.exponential.x2_label')}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  style={{
                    width: '100%',
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)'
                  }}
                  value={x2Str}
                  onChange={(e) => setX2Str(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        {isParamTooHigh && (
          <div
            style={{
              marginTop: 'var(--space-4)',
              padding: 'var(--space-3)',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              color: 'var(--color-error)',
              border: '1px solid var(--color-error)',
              borderRadius: 'var(--radius-md)'
            }}
          >
            {t('distributions.common.error_max_limit')}
          </div>
        )}
      </div>

      {results && (
        <div style={{ display: 'flex', flexWrap: 'wrap-reverse', gap: 'var(--space-6)' }}>
          <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <h3 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)' }}>
              {t('distributions.common.results')}
            </h3>

            <ResultCard title={t('distributions.common.expected_value')} value={results.expected} />
            <ResultCard title={t('distributions.common.variance')} value={results.variance} />

            {calcMode === 'value' ? (
              <ResultCard
                title={
                  calcType === 'less'
                    ? `P(X ≤ ${x})`
                    : calcType === 'greater'
                      ? `P(X > ${x})`
                      : `P(${x1} ≤ X ≤ ${x2})`
                }
                value={results.probability}
                description={t('distributions.common.probability')}
                highlight
              />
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
                    title={
                      calcType === 'less'
                        ? `P(X ≤ ${results.computedX!.toFixed(4)}) ≈ ${p}`
                        : `P(X > ${results.computedX!.toFixed(4)}) ≈ ${p}`
                    }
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
                renderChart={(tLocal, isCaptureMode) => (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={results.graphData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                      <XAxis
                        dataKey="x"
                        type="number"
                        domain={['dataMin', 'dataMax']}
                        tickFormatter={(val: number) => val.toFixed(1)}
                        label={{ value: tLocal('distributions.common.x_value'), position: 'insideBottom', offset: -10 }}
                      />
                      <YAxis
                        label={{
                          value: graphType === 'pdf'
                            ? tLocal('distributions.common.prob_density')
                            : tLocal('distributions.common.cumulative_func'),
                          angle: -90,
                          position: 'insideLeft',
                          offset: -10
                        }}
                        tickFormatter={(val: number) => val.toFixed(3)}
                        domain={graphType === 'cdf' ? [0, 1] : ['auto', 'auto']}
                      />
                      <Tooltip
                        formatter={(value: any): [string, string] => [
                          typeof value === 'number' ? value.toFixed(6) : String(value),
                          graphType === 'pdf'
                            ? tLocal('distributions.common.density_pdf')
                            : tLocal('distributions.common.cumulative_cdf')
                        ]}
                        labelFormatter={(label: any) =>
                          `X = ${typeof label === 'number' ? label.toFixed(2) : String(label)}`
                        }
                      />

                      <Area
                        isAnimationActive={!isCaptureMode}
                        type="monotone"
                        dataKey={graphType === 'pdf' ? 'pdf' : 'cdf'}
                        stroke="var(--color-primary)"
                        fill={graphType === 'pdf' ? 'none' : 'var(--color-primary)'}
                        fillOpacity={graphType === 'pdf' ? 0 : 0.1}
                        strokeWidth={2}
                      />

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

                      {calcType === 'less' && (
                        <ReferenceLine x={results.actualX} stroke="var(--color-error)" strokeDasharray="3 3" />
                      )}
                      {calcType === 'greater' && (
                        <ReferenceLine x={results.actualX} stroke="var(--color-error)" strokeDasharray="3 3" />
                      )}
                      {calcType === 'between' && (
                        <>
                          <ReferenceLine x={results.actualX1} stroke="var(--color-error)" strokeDasharray="3 3" />
                          <ReferenceLine x={results.actualX2} stroke="var(--color-error)" strokeDasharray="3 3" />
                        </>
                      )}

                      <ReferenceLine
                        x={results.expected}
                        stroke="var(--color-text-muted)"
                        strokeDasharray="3 3"
                        label={tLocal('distributions.common.middle')}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              />
            </div>
          </div>

          <div className="card" style={{ flex: '2 1 500px', padding: 'var(--space-4)', minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
              <h3 style={{ margin: 0 }}>{t('distributions.common.graph_title')}</h3>

              <SegmentedControl
                value={graphType}
                onChange={(val) => setGraphType(val as 'pdf' | 'cdf')}
                options={[
                  { label: t('distributions.common.graph_type_pdf'), value: 'pdf' },
                  { label: t('distributions.common.graph_type_cdf'), value: 'cdf' }
                ]}
              />
            </div>

            <div style={{ width: '100%', height: '400px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={results.graphData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <XAxis
                    dataKey="x"
                    type="number"
                    domain={['dataMin', 'dataMax']}
                    tickFormatter={(val: number) => val.toFixed(1)}
                    label={{ value: t('distributions.common.x_value'), position: 'insideBottom', offset: -10 }}
                  />
                  <YAxis
                    label={{
                      value: graphType === 'pdf'
                        ? t('distributions.common.prob_density')
                        : t('distributions.common.cumulative_func'),
                      angle: -90,
                      position: 'insideLeft',
                      offset: -10
                    }}
                    tickFormatter={(val: number) => val.toFixed(3)}
                    domain={graphType === 'cdf' ? [0, 1] : ['auto', 'auto']}
                  />
                  <Tooltip
                    formatter={(value: number | any): [string, string] => [
                      typeof value === 'number' ? value.toFixed(6) : String(value),
                      graphType === 'pdf'
                        ? t('distributions.common.density_pdf')
                        : t('distributions.common.cumulative_cdf')
                    ]}
                    labelFormatter={(label: number | any) =>
                      `X = ${typeof label === 'number' ? label.toFixed(2) : String(label)}`
                    }
                  />

                  <Area
                    type="monotone"
                    dataKey={graphType === 'pdf' ? 'pdf' : 'cdf'}
                    stroke="var(--color-primary)"
                    fill={graphType === 'pdf' ? 'none' : 'var(--color-primary)'}
                    fillOpacity={graphType === 'pdf' ? 0 : 0.1}
                    strokeWidth={2}
                  />

                  {graphType === 'pdf' && (
                    <Area
                      type="monotone"
                      dataKey="shadedPdf"
                      stroke="none"
                      fill="var(--color-secondary)"
                      fillOpacity={0.6}
                    />
                  )}

                  {calcType === 'less' && (
                    <ReferenceLine x={results.actualX} stroke="var(--color-error)" strokeDasharray="3 3" />
                  )}
                  {calcType === 'greater' && (
                    <ReferenceLine x={results.actualX} stroke="var(--color-error)" strokeDasharray="3 3" />
                  )}
                  {calcType === 'between' && (
                    <>
                      <ReferenceLine x={results.actualX1} stroke="var(--color-error)" strokeDasharray="3 3" />
                      <ReferenceLine x={results.actualX2} stroke="var(--color-error)" strokeDasharray="3 3" />
                    </>
                  )}

                  <ReferenceLine
                    x={results.expected}
                    stroke="var(--color-text-muted)"
                    strokeDasharray="3 3"
                    label={t('distributions.common.middle')}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <p className="text-muted text-center" style={{ fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-4)' }}>
              {graphType === 'pdf'
                ? t('distributions.common.exponential_graph_desc_pdf', { prob: (results.probability * 100).toFixed(2) })
                : t('distributions.common.exponential_graph_desc_cdf')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};