import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
    ReferenceLine,
    Cell
} from 'recharts';
import { ResultCard } from '../../../../components/ui/ResultCard';
import { SegmentedControl } from '../../../../components/ui/SegmentedControl';
import {
    hypergeometricCDF,
    hypergeometricExpectedValue,
    hypergeometricPMF,
    hypergeometricVariance,
    hypergeometricQuantile
} from '../../../../lib/math/distributions';
import { ReportActions } from '../../../../components/ui/ReportActions';

export const HypergeometricCalculator: React.FC = () => {
    const { t, i18n } = useTranslation();

    const [populationStr, setPopulationStr] = useState<string>('20');
    const [successesStr, setSuccessesStr] = useState<string>('7');
    const [sampleStr, setSampleStr] = useState<string>('5');
    const [targetXStr, setTargetXStr] = useState<string>('2');

    const [calcMode, setCalcMode] = useState<'value' | 'probability'>('value');
    const [calcTypeValue, setCalcTypeValue] = useState<'exact' | 'less' | 'greater'>('exact');
    const [calcTypeProb, setCalcTypeProb] = useState<'less' | 'greater'>('less');
    const [inputProbStr, setInputProbStr] = useState<string>('0.5');
    const [graphType, setGraphType] = useState<'pmf' | 'cdf'>('pmf');

    const N = parseInt(populationStr, 10);
    const K = parseInt(successesStr, 10);
    const n = parseInt(sampleStr, 10);
    const targetX = parseInt(targetXStr, 10);
    const inputProb = parseFloat(inputProbStr);

    const isNTooHigh = N > 1000;
    const isKTooHigh = K > 1000;
    const isSampleTooHigh = n > 1000;
    const isXTooHigh = targetX > 1000;

    const isValidN = !isNaN(N) && Number.isInteger(N) && N > 0 && !isNTooHigh;
    const isValidK = !isNaN(K) && Number.isInteger(K) && K >= 0 && !isKTooHigh;
    const isValidSample = !isNaN(n) && Number.isInteger(n) && n >= 0 && !isSampleTooHigh;
    const isValidInputProb = !isNaN(inputProb) && inputProb > 0 && inputProb < 1;

    const isValidParams =
        isValidN &&
        isValidK &&
        isValidSample &&
        K <= N &&
        n <= N;

    const minX = isValidParams ? Math.max(0, n - (N - K)) : 0;
    const maxX = isValidParams ? Math.min(n, K) : 0;

    const isValidX =
        !isNaN(targetX) &&
        Number.isInteger(targetX) &&
        targetX >= minX &&
        targetX <= maxX &&
        !isXTooHigh;

    const hasLogicalError =
        (isValidN && isValidK && K > N) ||
        (isValidN && isValidSample && n > N);

    const results = useMemo(() => {
        if (!isValidParams) return null;

        let pmfVal: number | null = null;
        let cdfVal: number | null = null;
        let greaterVal: number | null = null;
        let computedX: number | null = null;
        let actualTarget = targetX;

        if (calcMode === 'probability') {
            if (isValidInputProb) {
                const targetProb = calcTypeProb === 'greater' ? 1 - inputProb : inputProb;
                computedX = hypergeometricQuantile(targetProb, N, K, n);
                actualTarget = computedX;
            }
        }

        const isValidActualX = calcMode === 'value' ? isValidX : isValidInputProb;

        const graphData = [];
        for (let x = minX; x <= maxX; x++) {
            let isTarget = false;
            if (isValidActualX) {
                if (calcMode === 'probability') {
                    isTarget = calcTypeProb === 'less' ? x <= actualTarget : x > actualTarget;
                } else {
                    if (calcTypeValue === 'exact') isTarget = x === actualTarget;
                    else if (calcTypeValue === 'less') isTarget = x <= actualTarget;
                    else if (calcTypeValue === 'greater') isTarget = x > actualTarget;
                }
            }

            graphData.push({
                x,
                probability: hypergeometricPMF(x, N, K, n),
                cumulative: hypergeometricCDF(x, N, K, n),
                isTarget
            });
        }

        if (isValidActualX) {
            pmfVal = hypergeometricPMF(actualTarget, N, K, n);
            cdfVal = hypergeometricCDF(actualTarget, N, K, n);
            greaterVal = 1 - cdfVal;
        }

        return {
            expected: hypergeometricExpectedValue(N, K, n),
            variance: hypergeometricVariance(N, K, n),
            pmfTarget: pmfVal,
            cdfTarget: cdfVal,
            greaterTarget: greaterVal,
            computedX,
            actualTarget,
            isValidActualX,
            graphData
        };
    }, [N, K, n, targetX, inputProb, calcMode, calcTypeProb, calcTypeValue, minX, maxX, isValidParams, isValidX, isValidInputProb]);

    const getReportConfig = (locale: 'tr' | 'en') => {
        if (!results) return null;
        const tr = i18n.getFixedT(locale);
        return {
            title: tr('app.title'),
            distributionName: tr('distributions.hypergeometric.title'),
            parameters: {
                [tr('distributions.hypergeometric.population_label')]: N,
                [tr('distributions.hypergeometric.successes_label')]: K,
                [tr('distributions.hypergeometric.sample_label')]: n,
                [tr('distributions.common.mode')]: calcMode === 'value' ? tr('distributions.common.mode_value') : tr('distributions.common.mode_probability'),
                [tr('distributions.normal.calc_type')]: calcMode === 'value'
                    ? (calcTypeValue === 'exact' ? tr('distributions.common.calc_exact') : calcTypeValue === 'less' ? tr('distributions.normal.calc_less_than') : tr('distributions.normal.calc_greater_than'))
                    : (calcTypeProb === 'less' ? tr('distributions.normal.calc_less_than') : tr('distributions.normal.calc_greater_than')),
                ...(calcMode === 'value'
                    ? { [tr('distributions.hypergeometric.x_label')]: targetX }
                    : { [tr('distributions.common.input_p')]: inputProb }),
            },
            results: {
                [tr('distributions.common.expected_value')]: results.expected.toFixed(4),
                [tr('distributions.common.variance')]: results.variance.toFixed(4),
                ...(calcMode === 'probability'
                    ? { [tr('distributions.common.result_xValue')]: results.computedX!.toFixed(4) }
                    : {
                        ...(calcTypeValue === 'exact' && results.pmfTarget != null ? { [tr('distributions.common.exact_prob')]: results.pmfTarget!.toFixed(6) } : {}),
                        ...(calcTypeValue === 'less' && results.cdfTarget != null ? { [tr('distributions.common.cumulative_prob_cdf')]: results.cdfTarget!.toFixed(6) } : {}),
                        ...(calcTypeValue === 'greater' && results.greaterTarget != null ? { [tr('distributions.common.exceeding_prob')]: results.greaterTarget!.toFixed(6) } : {}),
                    }),
            },
        };
    };

    return (
        <div className="container" style={{ maxWidth: '1000px' }}>
            <div className="card mb-6" style={{ marginBottom: 'var(--space-6)' }}>
                <h2 className="card-title" style={{ fontSize: 'var(--font-size-2xl)' }}>
                    {t('distributions.hypergeometric.title')}
                </h2>

                <p className="text-muted mb-6" style={{ marginBottom: 'var(--space-6)' }}>
                    {t('distributions.hypergeometric.description')}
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

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                            {t('distributions.hypergeometric.population_label')}
                        </label>
                        <input
                            type="number"
                            step="1"
                            min="1"
                            style={{
                                width: '100%',
                                padding: 'var(--space-3)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--color-border)'
                            }}
                            placeholder={t('distributions.hypergeometric.population_placeholder')}
                            value={populationStr}
                            onChange={(e) => setPopulationStr(e.target.value)}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                            {t('distributions.hypergeometric.successes_label')}
                        </label>
                        <input
                            type="number"
                            step="1"
                            min="0"
                            style={{
                                width: '100%',
                                padding: 'var(--space-3)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--color-border)'
                            }}
                            placeholder={t('distributions.hypergeometric.successes_placeholder')}
                            value={successesStr}
                            onChange={(e) => setSuccessesStr(e.target.value)}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                            {t('distributions.hypergeometric.sample_label')}
                        </label>
                        <input
                            type="number"
                            step="1"
                            min="0"
                            style={{
                                width: '100%',
                                padding: 'var(--space-3)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--color-border)'
                            }}
                            placeholder={t('distributions.hypergeometric.sample_placeholder')}
                            value={sampleStr}
                            onChange={(e) => setSampleStr(e.target.value)}
                        />
                    </div>

                    {calcMode === 'value' ? (
                        <div>
                            <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                                {t('distributions.hypergeometric.x_label')}
                            </label>
                            <input
                                type="number"
                                step="1"
                                min={isValidParams ? minX : 0}
                                max={isValidParams ? maxX : undefined}
                                style={{
                                    width: '100%',
                                    padding: 'var(--space-3)',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--color-border)'
                                }}
                                placeholder={t('distributions.hypergeometric.x_placeholder')}
                                value={targetXStr}
                                onChange={(e) => setTargetXStr(e.target.value)}
                            />
                        </div>
                    ) : (
                        <div>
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
                                value={inputProbStr}
                                onChange={(e) => setInputProbStr(e.target.value)}
                            />
                            {!isValidInputProb && inputProbStr !== '' && (
                                <div style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-2)' }}>
                                    {t('distributions.common.errors_invalidProbability')}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {(isNTooHigh || isKTooHigh || isSampleTooHigh || isXTooHigh) && (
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

                {hasLogicalError && (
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
                        {t('distributions.hypergeometric.error_invalid_relation')}
                    </div>
                )}

                {isValidParams && (
                    <p
                        className="text-muted"
                        style={{ marginTop: 'var(--space-4)', fontSize: 'var(--font-size-sm)' }}
                    >
                        {t('distributions.hypergeometric.valid_x_range', { min: minX, max: maxX })}
                    </p>
                )}
            </div>

            {results && (
                <div style={{ display: 'flex', flexWrap: 'wrap-reverse', gap: 'var(--space-6)' }}>
                    <div
                        style={{
                            flex: '1 1 300px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 'var(--space-4)'
                        }}
                    >
                        <h3 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)' }}>
                            {t('distributions.common.results')}
                        </h3>

                        <ResultCard
                            title={t('distributions.common.expected_value')}
                            value={results.expected}
                        />

                        <ResultCard
                            title={t('distributions.common.variance')}
                            value={results.variance}
                        />

                        {results.isValidActualX && (
                            <div>
                                {calcMode === 'probability' && (
                                    <ResultCard
                                        title={calcTypeProb === 'less' ? `P(X ≤ x) ${t('distributions.common.result_xValue')}` : `P(X > x) ${t('distributions.common.result_xValue')}`}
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
                            <ReportActions
                                configBuilder={getReportConfig}
                                renderChart={(tLocal, isCaptureMode) => (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={results.graphData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                                            <XAxis
                                                dataKey="x"
                                                label={{
                                                    value: tLocal('distributions.common.hypergeometric_x_label'),
                                                    position: 'insideBottom',
                                                    offset: -10
                                                }}
                                                tick={{ fontSize: 12 }}
                                            />
                                            <YAxis
                                                label={{
                                                    value:
                                                        graphType === 'pmf'
                                                            ? tLocal('distributions.common.hypergeometric_y_label_pmf')
                                                            : tLocal('distributions.common.hypergeometric_y_label_cdf'),
                                                    angle: -90,
                                                    position: 'insideLeft'
                                                }}
                                                tick={{ fontSize: 12 }}
                                                domain={graphType === 'cdf' ? [0, 1] : ['auto', 'auto']}
                                            />
                                            <Tooltip
                                                formatter={(value: any): [string, string] => [
                                                    typeof value === 'number' ? value.toFixed(6) : String(value),
                                                    graphType === 'pmf' ? 'PMF' : 'CDF'
                                                ]}
                                                labelFormatter={(label: any) => `X = ${label}`}
                                            />
                                            <Bar
                                                isAnimationActive={!isCaptureMode}
                                                dataKey={graphType === 'pmf' ? 'probability' : 'cumulative'}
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

                    <div className="card" style={{ flex: '2 1 500px', padding: 'var(--space-4)', minWidth: 0 }}>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: 'var(--space-4)',
                                flexWrap: 'wrap',
                                gap: 'var(--space-4)'
                            }}
                        >
                            <h3 style={{ margin: 0 }}>{t('distributions.common.graph_title')}</h3>

                            <div
                                style={{
                                    display: 'flex',
                                    background: 'var(--color-bg-hover)',
                                    borderRadius: '999px',
                                    padding: '4px',
                                    border: '1px solid var(--color-border)'
                                }}
                            >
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

                        <div style={{ width: '100%', height: '400px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={results.graphData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                                    <XAxis
                                        dataKey="x"
                                        label={{
                                            value: t('distributions.common.hypergeometric_x_label'),
                                            position: 'insideBottom',
                                            offset: -10
                                        }}
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis
                                        label={{
                                            value:
                                                graphType === 'pmf'
                                                    ? t('distributions.common.hypergeometric_y_label_pmf')
                                                    : t('distributions.common.hypergeometric_y_label_cdf'),
                                            angle: -90,
                                            position: 'insideLeft'
                                        }}
                                        tick={{ fontSize: 12 }}
                                        domain={graphType === 'cdf' ? [0, 1] : ['auto', 'auto']}
                                    />
                                    <Tooltip
                                        formatter={(value: number | any): [string, string] => [
                                            typeof value === 'number' ? value.toFixed(6) : String(value),
                                            graphType === 'pmf' ? 'PMF' : 'CDF'
                                        ]}
                                        labelFormatter={(label: number | any) => `X = ${label}`}
                                    />
                                    <Bar
                                        dataKey={graphType === 'pmf' ? 'probability' : 'cumulative'}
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

                        <p
                            className="text-muted text-center"
                            style={{ fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-4)' }}
                        >
                            {graphType === 'pmf'
                                ? t('distributions.common.hypergeometric_graph_desc_pmf')
                                : t('distributions.common.hypergeometric_graph_desc_cdf')}{' '}
                            {results.isValidActualX &&
                                t('distributions.common.hypergeometric_target_highlight', {
                                    target: results.actualTarget
                                })}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};