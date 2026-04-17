import type { ColumnDistributionConfig, SimulationConfig } from '../types/simulation';

/**
 * Ensures the value is a valid finite number.
 */
export const safeParseNumber = (val: any): number | undefined => {
  if (val === undefined || val === null || val === '') return undefined;
  const num = Number(val);
  return Number.isFinite(num) ? num : undefined;
};

/**
 * Validates the global structure and limits of the simulation.
 */
export const validateSimulationBounds = (config: SimulationConfig): string | null => {
  if (config.rows <= 0 || config.rows > 10000) {
    return 'simulation.error.invalidRows';
  }
  if (config.cols <= 0 || config.cols > 50) {
    return 'simulation.error.invalidCols';
  }
  return null;
};

/**
 * Validates a single column's distribution config and returns an i18n error key if invalid.
 */
export const validateDistributionConfig = (config: ColumnDistributionConfig): string | null => {
  if (config.name !== undefined && config.name.trim() === '') {
    return 'simulation.error.missingName';
  }

  const { distribution, parameters } = config;

  if (distribution === 'normal') {
    const mean = safeParseNumber(parameters.mean);
    const sd = safeParseNumber(parameters.sd);
    
    if (mean === undefined) return 'simulation.error.missingMean';
    if (sd === undefined) return 'simulation.error.missingSd';
    if (sd <= 0) return 'simulation.error.negativeSd';
  }

  if (distribution === 'poisson') {
    const lambda = safeParseNumber(parameters.lambda);
    
    if (lambda === undefined) return 'simulation.error.missingLambda';
    if (lambda <= 0) return 'simulation.error.negativeLambda';
  }

  if (distribution === 'uniform') {
    const min = safeParseNumber(parameters.min);
    const max = safeParseNumber(parameters.max);
    
    if (min === undefined || max === undefined) return 'simulation.error.missingMinMax';
    if (min > max) return 'simulation.error.minGreaterMax';
  }

  if (distribution === 'bernoulli') {
    const p = safeParseNumber(parameters.p);
    if (p === undefined) return 'simulation.error.missingP';
    if (p < 0 || p > 1) return 'simulation.error.invalidP';
  }

  if (distribution === 'binomial') {
    const n = safeParseNumber(parameters.n);
    const p = safeParseNumber(parameters.p);
    
    if (n === undefined) return 'simulation.error.missingN';
    if (!Number.isInteger(n) || n <= 0) return 'simulation.error.invalidN';
    if (p === undefined) return 'simulation.error.missingP';
    if (p < 0 || p > 1) return 'simulation.error.invalidP';
  }

  if (distribution === 'geometric') {
    const p = safeParseNumber(parameters.p);
    if (p === undefined) return 'simulation.error.missingP';
    if (p <= 0 || p > 1) return 'simulation.error.invalidPGeometric';
  }

  if (distribution === 'exponential') {
    const lambda = safeParseNumber(parameters.lambda);
    if (lambda === undefined) return 'simulation.error.missingLambdaExp';
    if (lambda <= 0) return 'simulation.error.negativeLambdaExp';
  }

  if (distribution === 'gamma') {
    const alpha = safeParseNumber(parameters.alpha);
    const lambda = safeParseNumber(parameters.lambda);
    
    if (alpha === undefined) return 'simulation.error.missingAlpha';
    if (alpha <= 0) return 'simulation.error.negativeAlpha';
    if (lambda === undefined) return 'simulation.error.missingLambdaExp';
    if (lambda <= 0) return 'simulation.error.negativeLambdaExp';
  }

  if (distribution === 'erlang') {
    const k = safeParseNumber(parameters.k);
    const lambda = safeParseNumber(parameters.lambda);
    
    if (k === undefined) return 'simulation.error.missingK';
    if (!Number.isInteger(k) || k <= 0) return 'simulation.error.invalidK';
    if (lambda === undefined) return 'simulation.error.missingLambdaExp';
    if (lambda <= 0) return 'simulation.error.negativeLambdaExp';
  }

  if (distribution === 'negative_binomial') {
    const r = safeParseNumber(parameters.r);
    const p = safeParseNumber(parameters.p);
    
    if (r === undefined) return 'simulation.error.missingR';
    if (!Number.isInteger(r) || r <= 0) return 'simulation.error.invalidR';
    if (p === undefined) return 'simulation.error.missingP';
    if (p <= 0 || p > 1) return 'simulation.error.invalidPGeometric'; // we can reuse this
  }

  if (distribution === 'hypergeometric') {
    const N = safeParseNumber(parameters.N);
    const K = safeParseNumber(parameters.K);
    const n = safeParseNumber(parameters.n);
    
    if (N === undefined || K === undefined || n === undefined) return 'simulation.error.missingHypergeom';
    if (!Number.isInteger(N) || !Number.isInteger(K) || !Number.isInteger(n)) return 'simulation.error.invalidHypergeomInt';
    if (N <= 0 || K < 0 || K > N || n < 0 || n > N) return 'simulation.error.invalidHypergeomRelations';
  }

  if (distribution === 'multinomial') {
    const n = safeParseNumber(parameters.n);
    if (n === undefined) return 'simulation.error.missingN';
    if (!Number.isInteger(n) || n <= 0) return 'simulation.error.invalidN';
    
    const probsStr = String(parameters.probabilities || '');
    if (!probsStr.trim()) return 'simulation.error.missingProbabilities';
    
    const probs = probsStr.split(',').map(s => Number(s.trim()));
    if (probs.some(v => !Number.isFinite(v) || v < 0)) return 'simulation.error.invalidProbabilitiesList';
    
    const sum = probs.reduce((acc, val) => acc + val, 0);
    if (Math.abs(sum - 1) > 0.0001) return 'simulation.error.probabilitiesNotSumTo1';
  }

  if (distribution === 'discrete_uniform') {
    const min = safeParseNumber(parameters.min);
    const max = safeParseNumber(parameters.max);
    
    if (min === undefined || max === undefined) return 'simulation.error.missingMinMaxDiscrete';
    if (!Number.isInteger(min) || !Number.isInteger(max)) return 'simulation.error.nonIntegerMinMax';
    if (min > max) return 'simulation.error.invalidRangeDiscrete';
  }

  if (distribution === 'skellam') {
    const mu1 = safeParseNumber(parameters.mu1);
    const mu2 = safeParseNumber(parameters.mu2);
    
    if (mu1 === undefined) return 'simulation.error.missingMu1';
    if (mu1 <= 0) return 'simulation.error.negativeMu1';
    if (mu2 === undefined) return 'simulation.error.missingMu2';
    if (mu2 <= 0) return 'simulation.error.negativeMu2';
  }

  if (distribution === 'beta') {
    const alpha = safeParseNumber(parameters.alpha);
    const beta = safeParseNumber(parameters.beta);
    
    if (alpha === undefined || beta === undefined) return 'simulation.error.missingAlphaBeta';
    if (alpha <= 0 || beta <= 0) return 'simulation.error.negativeAlphaBeta';
  }

  if (distribution === 'chi_square') {
    const df = safeParseNumber(parameters.df);
    if (df === undefined) return 'simulation.error.missingDf';
    if (df <= 0) return 'simulation.error.negativeDf';
  }

  if (distribution === 't_distribution') {
    const df = safeParseNumber(parameters.df);
    if (df === undefined) return 'simulation.error.missingDf';
    if (df <= 0) return 'simulation.error.negativeDf';
  }

  if (distribution === 'f_distribution') {
    const df1 = safeParseNumber(parameters.df1);
    const df2 = safeParseNumber(parameters.df2);
    
    if (df1 === undefined || df2 === undefined) return 'simulation.error.missingDf1Df2';
    if (df1 <= 0 || df2 <= 0) return 'simulation.error.negativeDf1Df2';
  }

  return null;
};
