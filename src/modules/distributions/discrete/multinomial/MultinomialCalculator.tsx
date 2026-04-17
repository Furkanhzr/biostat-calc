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
    Legend
} from 'recharts';
import { ResultCard } from '../../../../components/ui/ResultCard';
import {
    multinomialExpectedCounts,
    multinomialPMF,
    multinomialVariances
} from '../../../../lib/math/distributions';
import { ReportActions } from '../../../../components/ui/ReportActions';

const parseNumberList = (value: string): number[] => {
    return value
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
        .map((item) => Number(item));
};

export const MultinomialCalculator: React.FC = () => {
    const { t, i18n } = useTranslation();

    const [nStr, setNStr] = useState<string>('4');
    const [probabilitiesStr, setProbabilitiesStr] = useState<string>('0.2, 0.5, 0.3');
    const [countsStr, setCountsStr] = useState<string>('1, 2, 1');
    const [graphType, setGraphType] = useState<'counts' | 'probabilities'>('counts');

    const n = parseInt(nStr, 10);
    const probabilities = useMemo(() => parseNumberList(probabilitiesStr), [probabilitiesStr]);
    const counts = useMemo(() => parseNumberList(countsStr), [countsStr]);

    const isNTooHigh = n > 10000;
    const isCategoryTooHigh = probabilities.length > 12 || counts.length > 12;

    const isValidN = !isNaN(n) && Number.isInteger(n) && n >= 0 && !isNTooHigh;

    const areProbabilitiesNumeric =
        probabilities.length >= 2 && probabilities.every((p) => Number.isFinite(p));

    const areCountsNumeric =
        counts.length >= 2 && counts.every((x) => Number.isFinite(x));

    const areCountsInteger =
        areCountsNumeric && counts.every((x) => Number.isInteger(x) && x >= 0);

    const areProbabilitiesInRange =
        areProbabilitiesNumeric && probabilities.every((p) => p >= 0 && p <= 1);

    const sameLength =
        probabilities.length >= 2 &&
        counts.length >= 2 &&
        probabilities.length === counts.length;

    const probabilitySum = areProbabilitiesNumeric
        ? probabilities.reduce((acc, p) => acc + p, 0)
        : NaN;

    const countSum = areCountsNumeric
        ? counts.reduce((acc, x) => acc + x, 0)
        : NaN;

    const isProbabilitySumValid =
        Number.isFinite(probabilitySum) && Math.abs(probabilitySum - 1) < 1e-8;

    const isCountSumValid =
        Number.isFinite(countSum) && countSum === n;

    const isValidInput =
        isValidN &&
        sameLength &&
        areProbabilitiesNumeric &&
        areCountsInteger &&
        areProbabilitiesInRange &&
        isProbabilitySumValid &&
        isCountSumValid &&
        !isCategoryTooHigh;

    const results = useMemo(() => {
        if (!isValidInput) return null;

        const expectedCounts = multinomialExpectedCounts(n, probabilities);
        const variances = multinomialVariances(n, probabilities);
        const exactProbability = multinomialPMF(counts, probabilities);

        const graphData = probabilities.map((p, index) => ({
            category: `${t('distributions.multinomial.category_short')} ${index + 1}`,
            probability: p,
            observedCount: counts[index],
            expectedCount: expectedCounts[index],
            variance: variances[index]
        }));

        return {
            exactProbability,
            expectedCounts,
            variances,
            graphData,
            categoryCount: probabilities.length
        };
    }, [isValidInput, n, probabilities, counts, t]);

    const getReportConfig = (locale: 'tr' | 'en') => {
        if (!results) return null;
        const tr = i18n.getFixedT(locale);
        const perCategory: Record<string, string> = {};
        results.graphData.forEach((item, index) => {
            perCategory[`${tr('distributions.multinomial.category_short')} ${index + 1}`] =
                `p=${item.probability.toFixed(4)}, x=${item.observedCount}, E=${item.expectedCount.toFixed(4)}, Var=${item.variance.toFixed(4)}`;
        });
        return {
            title: tr('app.title'),
            distributionName: tr('distributions.multinomial.title'),
            parameters: {
                [tr('distributions.multinomial.n_label')]: n,
                [tr('distributions.multinomial.probabilities_label')]: probabilitiesStr,
                [tr('distributions.multinomial.counts_label')]: countsStr,
            },
            results: {
                [tr('distributions.multinomial.exact_probability_title')]: results.exactProbability.toFixed(8),
                ...perCategory,
            },
        };
    };

    return (
        <div className="container" style={{ maxWidth: '1100px' }}>
            <div className="card mb-6" style={{ marginBottom: 'var(--space-6)' }}>
                <h2
                    className="card-title"
                    style={{ fontSize: 'var(--font-size-2xl)' }}
                >
                    {t('distributions.multinomial.title')}
                </h2>

                <p
                    className="text-muted mb-6"
                    style={{ marginBottom: 'var(--space-6)' }}
                >
                    {t('distributions.multinomial.description')}
                </p>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 'var(--space-4)',
                        marginBottom: 'var(--space-4)'
                    }}
                >
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                            {t('distributions.multinomial.n_label')}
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
                            placeholder={t('distributions.multinomial.n_placeholder')}
                            value={nStr}
                            onChange={(e) => setNStr(e.target.value)}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                            {t('distributions.multinomial.probabilities_label')}
                        </label>
                        <input
                            type="text"
                            style={{
                                width: '100%',
                                padding: 'var(--space-3)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--color-border)'
                            }}
                            placeholder={t('distributions.multinomial.probabilities_placeholder')}
                            value={probabilitiesStr}
                            onChange={(e) => setProbabilitiesStr(e.target.value)}
                        />
                    </div>
                </div>

                <div style={{ marginBottom: 'var(--space-2)' }}>
                    <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
                        {t('distributions.multinomial.counts_label')}
                    </label>
                    <input
                        type="text"
                        style={{
                            width: '100%',
                            padding: 'var(--space-3)',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--color-border)'
                        }}
                        placeholder={t('distributions.multinomial.counts_placeholder')}
                        value={countsStr}
                        onChange={(e) => setCountsStr(e.target.value)}
                    />
                </div>

                <p
                    className="text-muted"
                    style={{ fontSize: 'var(--font-size-sm)', marginBottom: 'var(--space-4)' }}
                >
                    {t('distributions.multinomial.input_hint')}
                </p>

                {(isNTooHigh || isCategoryTooHigh) && (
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

                {!sameLength && probabilities.length > 0 && counts.length > 0 && (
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
                        {t('distributions.multinomial.error_same_length')}
                    </div>
                )}

                {sameLength && !isProbabilitySumValid && areProbabilitiesNumeric && (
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
                        {t('distributions.multinomial.error_probability_sum')}
                    </div>
                )}

                {sameLength && areCountsInteger && isValidN && !isCountSumValid && (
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
                        {t('distributions.multinomial.error_count_sum', { n })}
                    </div>
                )}
            </div>

            {results && (
                <div style={{ display: 'flex', flexWrap: 'wrap-reverse', gap: 'var(--space-6)' }}>
                    <div
                        style={{
                            flex: '1 1 320px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 'var(--space-4)'
                        }}
                    >
                        <h3
                            style={{
                                borderBottom: '1px solid var(--color-border)',
                                paddingBottom: 'var(--space-2)'
                            }}
                        >
                            {t('distributions.common.results')}
                        </h3>

                        <ResultCard
                            title={t('distributions.multinomial.total_trials')}
                            value={n}
                        />

                        <ResultCard
                            title={t('distributions.multinomial.category_count')}
                            value={results.categoryCount}
                        />

                        <ResultCard
                            title={t('distributions.multinomial.exact_probability_title')}
                            value={results.exactProbability}
                            description={t('distributions.multinomial.exact_probability_desc')}
                            highlight
                        />

                        <div
                            className="card"
                            style={{
                                padding: 'var(--space-4)',
                                border: '1px solid var(--color-border)'
                            }}
                        >
                            <h4 style={{ marginTop: 0, marginBottom: 'var(--space-3)' }}>
                                {t('distributions.multinomial.category_summary')}
                            </h4>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                                {results.graphData.map((item, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            paddingBottom: 'var(--space-3)',
                                            borderBottom:
                                                index === results.graphData.length - 1
                                                    ? 'none'
                                                    : '1px solid var(--color-border)'
                                        }}
                                    >
                                        <strong>{item.category}</strong>
                                        <div className="text-muted" style={{ marginTop: 'var(--space-1)', fontSize: 'var(--font-size-sm)' }}>
                                            p = {item.probability.toFixed(4)} | x = {item.observedCount} | E[X] = {item.expectedCount.toFixed(4)} | Var(X) = {item.variance.toFixed(4)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginTop: 'auto', paddingTop: 'var(--space-4)' }}>
                            <ReportActions
                                configBuilder={getReportConfig}
                                renderChart={(tLocal, isCaptureMode) => {
                                    const chartData = results.graphData.map((item, index) => ({
                                        ...item,
                                        category: `${tLocal('distributions.multinomial.category_short')} ${index + 1}`,
                                    }));
                                    return (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart
                                                data={chartData}
                                                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                                            >
                                                <CartesianGrid
                                                    strokeDasharray="3 3"
                                                    vertical={false}
                                                    stroke="var(--color-border)"
                                                />
                                                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                                                <YAxis
                                                    tick={{ fontSize: 12 }}
                                                    label={{
                                                        value:
                                                            graphType === 'counts'
                                                                ? tLocal('distributions.multinomial.graph_y_label_counts')
                                                                : tLocal('distributions.multinomial.graph_y_label_probabilities'),
                                                        angle: -90,
                                                        position: 'insideLeft',
                                                    }}
                                                />
                                                <Tooltip
                                                    formatter={(value: any, name: any): [string, string] => [
                                                        typeof value === 'number' ? value.toFixed(6) : String(value),
                                                        String(name),
                                                    ]}
                                                />
                                                <Legend />

                                                {graphType === 'counts' ? (
                                                    <>
                                                        <Bar
                                                            isAnimationActive={!isCaptureMode}
                                                            dataKey="observedCount"
                                                            name={tLocal('distributions.multinomial.observed_count')}
                                                            fill="var(--color-secondary)"
                                                            radius={[4, 4, 0, 0]}
                                                        />
                                                        <Bar
                                                            isAnimationActive={!isCaptureMode}
                                                            dataKey="expectedCount"
                                                            name={tLocal('distributions.multinomial.expected_count')}
                                                            fill="var(--color-primary)"
                                                            radius={[4, 4, 0, 0]}
                                                        />
                                                    </>
                                                ) : (
                                                    <Bar
                                                        isAnimationActive={!isCaptureMode}
                                                        dataKey="probability"
                                                        name={tLocal('distributions.multinomial.category_probability')}
                                                        fill="var(--color-primary)"
                                                        radius={[4, 4, 0, 0]}
                                                    />
                                                )}
                                            </BarChart>
                                        </ResponsiveContainer>
                                    );
                                }}
                            />
                        </div>
                    </div>

                    <div
                        className="card"
                        style={{
                            flex: '2 1 560px',
                            padding: 'var(--space-4)',
                            minWidth: 0
                        }}
                    >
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
                            <h3 style={{ margin: 0 }}>
                                {t('distributions.common.graph_title')}
                            </h3>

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
                                    onClick={() => setGraphType('counts')}
                                    style={{
                                        padding: 'var(--space-2) var(--space-5)',
                                        border: 'none',
                                        background:
                                            graphType === 'counts'
                                                ? 'var(--color-primary)'
                                                : 'transparent',
                                        color:
                                            graphType === 'counts'
                                                ? 'white'
                                                : 'var(--color-text-muted)',
                                        borderRadius: '999px',
                                        boxShadow:
                                            graphType === 'counts'
                                                ? '0 2px 4px rgba(0,0,0,0.15)'
                                                : 'none',
                                        cursor: 'pointer',
                                        fontWeight: 600,
                                        fontSize: 'var(--font-size-sm)',
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    {t('distributions.multinomial.graph_type_counts')}
                                </button>

                                <button
                                    onClick={() => setGraphType('probabilities')}
                                    style={{
                                        padding: 'var(--space-2) var(--space-5)',
                                        border: 'none',
                                        background:
                                            graphType === 'probabilities'
                                                ? 'var(--color-primary)'
                                                : 'transparent',
                                        color:
                                            graphType === 'probabilities'
                                                ? 'white'
                                                : 'var(--color-text-muted)',
                                        borderRadius: '999px',
                                        boxShadow:
                                            graphType === 'probabilities'
                                                ? '0 2px 4px rgba(0,0,0,0.15)'
                                                : 'none',
                                        cursor: 'pointer',
                                        fontWeight: 600,
                                        fontSize: 'var(--font-size-sm)',
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    {t('distributions.multinomial.graph_type_probabilities')}
                                </button>
                            </div>
                        </div>

                        <div style={{ width: '100%', height: '420px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={results.graphData}
                                    margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="var(--color-border)"
                                    />
                                    <XAxis
                                        dataKey="category"
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 12 }}
                                        label={{
                                            value:
                                                graphType === 'counts'
                                                    ? t('distributions.multinomial.graph_y_label_counts')
                                                    : t('distributions.multinomial.graph_y_label_probabilities'),
                                            angle: -90,
                                            position: 'insideLeft'
                                        }}
                                    />
                                    <Tooltip
                                        formatter={(value: number | any, name: number | any): [string, string] => [
                                            typeof value === 'number' ? value.toFixed(6) : String(value),
                                            String(name)
                                        ]}
                                    />
                                    <Legend />

                                    {graphType === 'counts' ? (
                                        <>
                                            <Bar
                                                dataKey="observedCount"
                                                name={t('distributions.multinomial.observed_count')}
                                                fill="var(--color-secondary)"
                                                radius={[4, 4, 0, 0]}
                                            />
                                            <Bar
                                                dataKey="expectedCount"
                                                name={t('distributions.multinomial.expected_count')}
                                                fill="var(--color-primary)"
                                                radius={[4, 4, 0, 0]}
                                            />
                                        </>
                                    ) : (
                                        <Bar
                                            dataKey="probability"
                                            name={t('distributions.multinomial.category_probability')}
                                            fill="var(--color-primary)"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    )}
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <p
                            className="text-muted text-center"
                            style={{
                                fontSize: 'var(--font-size-sm)',
                                marginTop: 'var(--space-4)'
                            }}
                        >
                            {graphType === 'counts'
                                ? t('distributions.multinomial.graph_desc_counts')
                                : t('distributions.multinomial.graph_desc_probabilities')}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};