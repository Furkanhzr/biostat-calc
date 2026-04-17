/**
 * Pure Mathematical Functions for Statistical Distributions
 * Keeps calculation logic separate from UI and React hooks.
 */

// --- Helper Functions ---

/**
 * Calculates factorial of n (n!)
 */
export const factorial = (n: number): number => {
  if (n < 0) return NaN;
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
};

/**
 * Error function approximation using Horner's method
 * Used for Normal CDF computation.
 * Max error: ~1.2 × 10^-7
 */
export const erf = (x: number): number => {
  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);

  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return sign * y;
};

// --- Poisson Distribution ---

/**
 * Poisson Probability Mass Function P(X = k)
 * @param k Number of occurrences (integer >= 0)
 * @param lambda Expected rate (> 0)
 */
export const poissonPMF = (k: number, lambda: number): number => {
  // Math.exp(-lambda) * Math.pow(lambda, k) / factorial(k)
  //Yukarıdaki şekilde de kullanılabilirdi fakat büyük sayılarda taşmaya neden oluyor.
  if (k < 0 || !Number.isInteger(k) || lambda <= 0) return 0;
  // Use log properties to avoid infinity/NaN for larger numbers
  const logProb = -lambda + k * Math.log(lambda) - logFactorial(k);
  return Math.exp(logProb);
};

/**
 * Helper: Natural log of factorial, avoids overflow for large k
 */
const logFactorial = (n: number): number => {
  let res = 0;
  for (let i = 2; i <= n; i++) res += Math.log(i);
  return res;
};

/**
 * Poisson Cumulative Distribution Function P(X <= k)
 */
export const poissonCDF = (k: number, lambda: number): number => {
  if (k < 0 || lambda <= 0) return 0;
  k = Math.floor(k);
  let cdf = 0;
  for (let i = 0; i <= k; i++) {
    cdf += poissonPMF(i, lambda);
  }
  return cdf;
};

/**
 * Poisson Quantile Function (Inverse CDF)
 * Returns the smallest integer k such that P(X <= k) >= p
 */
export const poissonQuantile = (p: number, lambda: number): number => {
  if (p <= 0) return 0;
  if (p >= 1) return Infinity;
  if (lambda <= 0) return 0;

  let k = 0;
  let currentCdf = 0;
  const MAX_ITER = lambda + 10 * Math.sqrt(lambda) + 1000;

  while (k < MAX_ITER) {
    currentCdf += poissonPMF(k, lambda);
    if (currentCdf >= p) {
      return k;
    }
    k++;
  }
  return k;
};

// --- Normal Distribution ---

/**
 * Normal Probability Density Function f(x)
 * @param x The value
 * @param mean The mean (μ)
 * @param sd Standard deviation (σ)
 */
export const normalPDF = (x: number, mean: number, sd: number): number => {
  if (sd <= 0) return 0;
  const variance = sd * sd;
  const exponent = -Math.pow(x - mean, 2) / (2 * variance);
  const coeff = 1 / (sd * Math.sqrt(2 * Math.PI));
  return coeff * Math.exp(exponent);
};

/**
 * Normal Cumulative Distribution Function P(X <= x)
 */
export const normalCDF = (x: number, mean: number, sd: number): number => {
  if (sd <= 0) return x >= mean ? 1 : 0;
  const z = (x - mean) / sd;
  return 0.5 * (1 + erf(z / Math.SQRT2));
};

/**
 * Normal Probability over an interval P(x1 <= X <= x2)
 */
export const normalInterval = (x1: number, x2: number, mean: number, sd: number): number => {
  if (x1 > x2) {
    // swap x1, x2 so x1 <= x2
    const temp = x1;
    x1 = x2;
    x2 = temp;
  }
  return normalCDF(x2, mean, sd) - normalCDF(x1, mean, sd);
};

/**
 * Normal Quantile Function (Inverse CDF)
 * Returns x such that P(X <= x) = p
 */
export const normalQuantile = (p: number, mean: number, sd: number): number => {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (sd <= 0) return mean;

  // Bisection method for accuracy and robustness
  let low = -15; // Represents extremely small probability
  let high = 15;
  let mid = 0;
  const epsilon = 1e-12; // High precision for UI outputs

  for (let i = 0; i < 100; i++) {
    mid = (low + high) / 2;
    const cdf = normalCDF(mid, 0, 1);
    if (Math.abs(cdf - p) < epsilon) break;
    if (cdf < p) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return mid * sd + mean;
};

// --- Bernoulli Distribution ---

/**
 * Bernoulli Probability Mass Function P(X = k)
 * @param k Value (0 or 1)
 * @param p Probability of success (0 <= p <= 1)
 */
export const bernoulliPMF = (k: number, p: number): number => {
  if (p < 0 || p > 1) return 0;
  if (k === 0) return 1 - p;
  if (k === 1) return p;
  return 0;
};

/**
 * Bernoulli Cumulative Distribution Function P(X <= k)
 */
export const bernoulliCDF = (k: number, p: number): number => {
  if (p < 0 || p > 1) return 0;
  if (k < 0) return 0;
  if (k < 1) return 1 - p;
  return 1;
};

/**
 * Bernoulli Quantile Function
 * Returns the smallest x in {0,1} such that P(X <= x) >= q
 */
export const bernoulliQuantile = (q: number, p: number): number => {
  if (p < 0 || p > 1 || q < 0 || q > 1) return NaN;
  if (q <= 1 - p) return 0;
  return 1;
};

/**
 * Bernoulli Expected Value E[X]
 */
export const bernoulliExpectedValue = (p: number): number => {
  if (p < 0 || p > 1) return NaN;
  return p;
};

/**
 * Bernoulli Variance Var(X)
 */
export const bernoulliVariance = (p: number): number => {
  if (p < 0 || p > 1) return NaN;
  return p * (1 - p);
};

// --- Binomial Distribution ---

/**
 * Helper: Calculates combinations nCr (n choose r)
 */
export const combination = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  let res = 1;
  k = Math.min(k, n - k); // optimize
  for (let i = 1; i <= k; i++) {
    res = res * (n - i + 1) / i;
  }
  return res;
};

/**
 * Binomial Probability Mass Function P(X = k)
 * @param k Number of successes
 * @param n Number of trials
 * @param p Probability of success in a single trial
 */
export const binomialPMF = (k: number, n: number, p: number): number => {
  if (p < 0 || p > 1 || n < 0 || !Number.isInteger(n) || k < 0 || !Number.isInteger(k) || k > n) return 0;
  return combination(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
};

/**
 * Binomial Cumulative Distribution Function P(X <= k)
 */
export const binomialCDF = (k: number, n: number, p: number): number => {
  if (p < 0 || p > 1 || n < 0) return 0;
  if (k < 0) return 0;
  k = Math.floor(k);
  if (k >= n) return 1;
  let cdf = 0;
  for (let i = 0; i <= k; i++) {
    cdf += binomialPMF(i, n, p);
  }
  return cdf;
};
/**
 * Binomial Quantile Function
 * Returns the smallest k such that P(X <= k) >= q
 */
export const binomialQuantile = (q: number, n: number, p: number): number => {
  if (q < 0 || q > 1 || n < 0 || !Number.isInteger(n) || p < 0 || p > 1) {
    return NaN;
  }

  if (q === 0) return 0;
  if (q === 1) return n;

  let cumulative = 0;
  for (let k = 0; k <= n; k++) {
    cumulative += binomialPMF(k, n, p);
    if (cumulative >= q) return k;
  }

  return n;
};

/**
 * Binomial Expected Value E[X]
 */
export const binomialExpectedValue = (n: number, p: number): number => {
  if (n < 0 || !Number.isInteger(n) || p < 0 || p > 1) return NaN;
  return n * p;
};

/**
 * Binomial Variance Var(X)
 */
export const binomialVariance = (n: number, p: number): number => {
  if (n < 0 || !Number.isInteger(n) || p < 0 || p > 1) return NaN;
  return n * p * (1 - p);
};
// --- Uniform Distribution (Continuous) ---

/**
 * Uniform Probability Density Function f(x)
 * @param x The value
 * @param a Minimum boundary
 * @param b Maximum boundary
 */
export const uniformPDF = (x: number, a: number, b: number): number => {
  if (a >= b) return 0; // Invalid range
  if (x >= a && x <= b) return 1 / (b - a);
  return 0;
};

/**
 * Uniform Cumulative Distribution Function P(X <= x)
 */
export const uniformCDF = (x: number, a: number, b: number): number => {
  if (a >= b) return 0;
  if (x < a) return 0;
  if (x >= b) return 1;
  return (x - a) / (b - a);
};

/**
 * Uniform Probability over an interval P(x1 <= X <= x2)
 */
export const uniformInterval = (x1: number, x2: number, a: number, b: number): number => {
  if (x1 > x2) {
    const temp = x1;
    x1 = x2;
    x2 = temp;
  }
  return uniformCDF(x2, a, b) - uniformCDF(x1, a, b);
};

/**
 * Uniform Quantile Function (Inverse CDF)
 * Returns x such that P(X <= x) = p
 */
export const uniformQuantile = (p: number, a: number, b: number): number => {
  if (a >= b) return NaN;
  if (p <= 0) return a;
  if (p >= 1) return b;
  return a + p * (b - a);
};

/**
 * Uniform Equal-Tail Central Interval from Probability
 * Returns [x1, x2] such that P(x1 <= X <= x2) = p
 * using equal tails on both sides.
 */
export const uniformCentralInterval = (
  p: number,
  a: number,
  b: number
): { x1: number; x2: number } => {
  if (a >= b) return { x1: NaN, x2: NaN };
  if (p <= 0) {
    const mid = (a + b) / 2;
    return { x1: mid, x2: mid };
  }
  if (p >= 1) {
    return { x1: a, x2: b };
  }

  const lowerP = (1 - p) / 2;
  const upperP = 1 - lowerP;

  return {
    x1: uniformQuantile(lowerP, a, b),
    x2: uniformQuantile(upperP, a, b)
  };
};

// --- Exponential Distribution ---

/**
 * Exponential Probability Density Function f(x)
 * @param x The value (x >= 0)
 * @param lambda Rate parameter (lambda > 0)
 */
export const exponentialPDF = (x: number, lambda: number): number => {
  if (lambda <= 0 || x < 0) return 0;
  return lambda * Math.exp(-lambda * x);
};

/**
 * Exponential Cumulative Distribution Function P(X <= x)
 */
export const exponentialCDF = (x: number, lambda: number): number => {
  if (lambda <= 0 || x < 0) return 0;
  return 1 - Math.exp(-lambda * x);
};
/**
 * Exponential Probability over an interval P(x1 <= X <= x2)
 */
export const exponentialInterval = (x1: number, x2: number, lambda: number): number => {
  if (lambda <= 0) return 0;

  if (x1 > x2) {
    const temp = x1;
    x1 = x2;
    x2 = temp;
  }

  const left = Math.max(0, x1);
  const right = Math.max(0, x2);

  if (left >= right) return 0;

  return exponentialCDF(right, lambda) - exponentialCDF(left, lambda);
};
/**
 * Exponential Quantile Function
 * Returns x such that P(X <= x) = q
 */
export const exponentialQuantile = (q: number, lambda: number): number => {
  if (lambda <= 0 || q < 0 || q > 1) return NaN;
  if (q === 1) return Infinity;
  if (q === 0) return 0;
  return -Math.log(1 - q) / lambda;
};

/**
 * Exponential Expected Value E[X]
 */
export const exponentialExpectedValue = (lambda: number): number => {
  if (lambda <= 0) return NaN;
  return 1 / lambda;
};

/**
 * Exponential Variance Var(X)
 */
export const exponentialVariance = (lambda: number): number => {
  if (lambda <= 0) return NaN;
  return 1 / (lambda * lambda);
};
// --- Geometric Distribution ---

/**
 * Geometric Probability Mass Function P(X = k)
 * X = number of trials until first success
 * Support: k = 1, 2, 3, ...
 * @param k Trial count until first success
 * @param p Probability of success in each independent trial
 */
export const geometricPMF = (k: number, p: number): number => {
  if (p <= 0 || p > 1 || !Number.isInteger(k) || k < 1) return 0;
  return Math.pow(1 - p, k - 1) * p;
};

/**
 * Geometric Cumulative Distribution Function P(X <= k)
 */
export const geometricCDF = (k: number, p: number): number => {
  if (p <= 0 || p > 1) return 0;
  if (k < 1) return 0;
  k = Math.floor(k);
  return 1 - Math.pow(1 - p, k);
};

/**
 * Geometric Expected Value E[X]
 */
export const geometricExpectedValue = (p: number): number => {
  if (p <= 0 || p > 1) return NaN;
  return 1 / p;
};

/**
 * Geometric Variance Var(X)
 */
export const geometricVariance = (p: number): number => {
  if (p <= 0 || p > 1) return NaN;
  return (1 - p) / (p * p);
};

/**
 * Geometric Quantile Function
 * Returns the smallest k such that P(X <= k) >= q
 */
export const geometricQuantile = (q: number, p: number): number => {
  if (p <= 0 || p > 1 || q < 0 || q > 1) return NaN;
  if (q === 0) return 1;
  if (q === 1) return Infinity;

  return Math.ceil(Math.log(1 - q) / Math.log(1 - p));
};

// --- Erlang Distribution ---

/**
 * Erlang Probability Density Function f(x)
 * Special case of Gamma distribution where shape k is a positive integer.
 * @param x Value (x >= 0)
 * @param k Shape parameter (positive integer)
 * @param lambda Rate parameter (lambda > 0)
 */
export const erlangPDF = (x: number, k: number, lambda: number): number => {
  if (x < 0 || lambda <= 0 || !Number.isInteger(k) || k <= 0) return 0;
  return (Math.pow(lambda, k) * Math.pow(x, k - 1) * Math.exp(-lambda * x)) / factorial(k - 1);
};

/**
 * Erlang Cumulative Distribution Function P(X <= x)
 */
export const erlangCDF = (x: number, k: number, lambda: number): number => {
  if (lambda <= 0 || !Number.isInteger(k) || k <= 0) return 0;
  if (x < 0) return 0;

  let sum = 0;
  for (let n = 0; n <= k - 1; n++) {
    sum += Math.pow(lambda * x, n) / factorial(n);
  }

  return 1 - Math.exp(-lambda * x) * sum;
};

/**
 * Erlang Probability over an interval P(x1 <= X <= x2)
 */
export const erlangInterval = (x1: number, x2: number, k: number, lambda: number): number => {
  if (x1 > x2) {
    const temp = x1;
    x1 = x2;
    x2 = temp;
  }
  return erlangCDF(x2, k, lambda) - erlangCDF(x1, k, lambda);
};

/**
 * Erlang Expected Value E[X]
 */
export const erlangExpectedValue = (k: number, lambda: number): number => {
  if (lambda <= 0 || !Number.isInteger(k) || k <= 0) return NaN;
  return k / lambda;
};

/**
 * Erlang Variance Var(X)
 */
export const erlangVariance = (k: number, lambda: number): number => {
  if (lambda <= 0 || !Number.isInteger(k) || k <= 0) return NaN;
  return k / (lambda * lambda);
};

/**
 * Erlang Quantile Function
 * Returns x such that P(X <= x) = q
 * Uses binary search on the Erlang CDF.
 */
export const erlangQuantile = (q: number, k: number, lambda: number): number => {
  if (
    q < 0 ||
    q > 1 ||
    lambda <= 0 ||
    !Number.isInteger(k) ||
    k <= 0
  ) {
    return NaN;
  }

  if (q === 0) return 0;
  if (q === 1) return Infinity;

  const mean = erlangExpectedValue(k, lambda);
  const sd = Math.sqrt(erlangVariance(k, lambda));

  let low = 0;
  let high = Math.max(mean + 10 * sd, 10 / lambda, 1);

  while (erlangCDF(high, k, lambda) < q) {
    high *= 2;
    if (high > 1e7) break;
  }

  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    const cdf = erlangCDF(mid, k, lambda);

    if (cdf < q) low = mid;
    else high = mid;
  }

  return (low + high) / 2;
};

// --- Negative Binomial Distribution ---

/**
 * Negative Binomial Probability Mass Function P(X = x)
 * X = number of failures before the r-th success
 * Support: x = 0, 1, 2, ...
 * @param x Number of failures
 * @param r Target number of successes (positive integer)
 * @param p Probability of success in a single trial
 */
export const negativeBinomialPMF = (x: number, r: number, p: number): number => {
  if (
    p <= 0 ||
    p > 1 ||
    !Number.isInteger(r) ||
    r <= 0 ||
    !Number.isInteger(x) ||
    x < 0
  ) {
    return 0;
  }

  return combination(x + r - 1, x) * Math.pow(1 - p, x) * Math.pow(p, r);
};

/**
 * Negative Binomial Cumulative Distribution Function P(X <= x)
 */
export const negativeBinomialCDF = (x: number, r: number, p: number): number => {
  if (p <= 0 || p > 1 || !Number.isInteger(r) || r <= 0) return 0;
  if (x < 0) return 0;

  x = Math.floor(x);

  let cdf = 0;
  for (let i = 0; i <= x; i++) {
    cdf += negativeBinomialPMF(i, r, p);
  }

  return cdf;
};

/**
 * Negative Binomial Expected Value E[X]
 * X = number of failures before the r-th success
 */
export const negativeBinomialExpectedValue = (r: number, p: number): number => {
  if (p <= 0 || p > 1 || !Number.isInteger(r) || r <= 0) return NaN;
  return (r * (1 - p)) / p;
};

/**
 * Negative Binomial Variance Var(X)
 * X = number of failures before the r-th success
 */
export const negativeBinomialVariance = (r: number, p: number): number => {
  if (p <= 0 || p > 1 || !Number.isInteger(r) || r <= 0) return NaN;
  return (r * (1 - p)) / (p * p);
};

/**
 * Negative Binomial Quantile Function
 * Returns the smallest x such that P(X <= x) >= q
 */
export const negativeBinomialQuantile = (q: number, r: number, p: number): number => {
  if (
    q < 0 ||
    q > 1 ||
    p <= 0 ||
    p > 1 ||
    !Number.isInteger(r) ||
    r <= 0
  ) {
    return NaN;
  }

  if (q === 0) return 0;
  if (q === 1) return Infinity;

  let cumulative = 0;
  let x = 0;

  while (x < 100000) {
    cumulative += negativeBinomialPMF(x, r, p);
    if (cumulative >= q) return x;
    x++;
  }

  return x;
};

// --- Gamma Distribution ---

/**
 * Gamma function approximation using Lanczos method.
 * Valid for positive real inputs.
 */
export const gammaFunction = (z: number): number => {
  if (z <= 0) return NaN;

  const p = [
    676.5203681218851,
    -1259.1392167224028,
    771.3234287776531,
    -176.6150291621406,
    12.507343278686905,
    -0.13857109526572012,
    9.984369578019572e-6,
    1.5056327351493116e-7
  ];

  if (z < 0.5) {
    return Math.PI / (Math.sin(Math.PI * z) * gammaFunction(1 - z));
  }

  z -= 1;
  let x = 0.9999999999998099;

  for (let i = 0; i < p.length; i++) {
    x += p[i] / (z + i + 1);
  }

  const t = z + p.length - 0.5;

  return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
};

/**
 * Gamma Probability Density Function f(x)
 * @param x Value (x >= 0)
 * @param alpha Shape parameter (alpha > 0)
 * @param lambda Rate parameter (lambda > 0)
 */
export const gammaPDF = (x: number, alpha: number, lambda: number): number => {
  if (x < 0 || alpha <= 0 || lambda <= 0) return 0;
  if (x === 0) {
    if (alpha < 1) return Infinity;
    if (alpha === 1) return lambda;
    return 0;
  }

  const gammaAlpha = gammaFunction(alpha);
  if (!isFinite(gammaAlpha) || gammaAlpha <= 0) return 0;

  return (
    (Math.pow(lambda, alpha) * Math.pow(x, alpha - 1) * Math.exp(-lambda * x)) /
    gammaAlpha
  );
};

/**
 * Numerical integration by trapezoidal rule
 */
const numericalIntegrate = (
  fn: (x: number) => number,
  start: number,
  end: number,
  steps = 400
): number => {
  if (end <= start) return 0;

  const h = (end - start) / steps;
  let area = 0;

  for (let i = 0; i < steps; i++) {
    const x1 = start + i * h;
    const x2 = x1 + h;
    area += ((fn(x1) + fn(x2)) / 2) * h;
  }

  return area;
};

/**
 * Gamma Cumulative Distribution Function P(X <= x)
 * Computed numerically by integrating the PDF from 0 to x.
 */
export const gammaCDF = (x: number, alpha: number, lambda: number): number => {
  if (alpha <= 0 || lambda <= 0) return 0;
  if (x <= 0) return 0;

  const cdf = numericalIntegrate(
    (t) => gammaPDF(t, alpha, lambda),
    0,
    x,
    500
  );

  if (cdf < 0) return 0;
  if (cdf > 1) return 1;
  return cdf;
};

/**
 * Gamma Probability over an interval P(x1 <= X <= x2)
 */
export const gammaInterval = (
  x1: number,
  x2: number,
  alpha: number,
  lambda: number
): number => {
  if (x1 > x2) {
    const temp = x1;
    x1 = x2;
    x2 = temp;
  }

  return gammaCDF(x2, alpha, lambda) - gammaCDF(x1, alpha, lambda);
};

/**
 * Gamma Expected Value E[X]
 */
export const gammaExpectedValue = (alpha: number, lambda: number): number => {
  if (alpha <= 0 || lambda <= 0) return NaN;
  return alpha / lambda;
};

/**
 * Gamma Variance Var(X)
 */
export const gammaVariance = (alpha: number, lambda: number): number => {
  if (alpha <= 0 || lambda <= 0) return NaN;
  return alpha / (lambda * lambda);
};

/**
 * Gamma Quantile Function
 * Returns x such that P(X <= x) = q
 * Uses binary search on the Gamma CDF.
 */
export const gammaQuantile = (q: number, alpha: number, lambda: number): number => {
  if (q < 0 || q > 1 || alpha <= 0 || lambda <= 0) return NaN;
  if (q === 0) return 0;
  if (q === 1) return Infinity;

  const mean = gammaExpectedValue(alpha, lambda);
  const sd = Math.sqrt(gammaVariance(alpha, lambda));

  let low = 0;
  let high = Math.max(mean + 10 * sd, 10 / lambda, 1);

  while (gammaCDF(high, alpha, lambda) < q) {
    high *= 2;
    if (high > 1e7) break;
  }

  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    const cdf = gammaCDF(mid, alpha, lambda);

    if (cdf < q) low = mid;
    else high = mid;
  }

  return (low + high) / 2;
};

// --- Hypergeometric Distribution ---

/**
 * Checks whether hypergeometric parameters are valid
 * @param N Population size
 * @param K Number of successes in population
 * @param n Sample size
 */
const isValidHypergeometricParams = (N: number, K: number, n: number): boolean => {
  return (
    Number.isInteger(N) &&
    Number.isInteger(K) &&
    Number.isInteger(n) &&
    N > 0 &&
    K >= 0 &&
    n >= 0 &&
    K <= N &&
    n <= N
  );
};

/**
 * Hypergeometric Probability Mass Function P(X = x)
 * @param x Number of observed successes in the sample
 * @param N Population size
 * @param K Number of successes in the population
 * @param n Sample size
 */
export const hypergeometricPMF = (x: number, N: number, K: number, n: number): number => {
  if (!isValidHypergeometricParams(N, K, n)) return 0;
  if (!Number.isInteger(x)) return 0;

  const minX = Math.max(0, n - (N - K));
  const maxX = Math.min(n, K);

  if (x < minX || x > maxX) return 0;

  const numerator = combination(K, x) * combination(N - K, n - x);
  const denominator = combination(N, n);

  if (denominator === 0) return 0;

  return numerator / denominator;
};

/**
 * Hypergeometric Cumulative Distribution Function P(X <= x)
 */
export const hypergeometricCDF = (x: number, N: number, K: number, n: number): number => {
  if (!isValidHypergeometricParams(N, K, n)) return 0;
  if (x < 0) return 0;

  x = Math.floor(x);

  const minX = Math.max(0, n - (N - K));
  const maxX = Math.min(n, K);

  if (x < minX) return 0;
  if (x >= maxX) return 1;

  let cdf = 0;
  for (let i = minX; i <= x; i++) {
    cdf += hypergeometricPMF(i, N, K, n);
  }

  return cdf;
};

/**
 * Hypergeometric Expected Value E[X]
 */
export const hypergeometricExpectedValue = (N: number, K: number, n: number): number => {
  if (!isValidHypergeometricParams(N, K, n)) return NaN;
  return n * (K / N);
};

/**
 * Hypergeometric Variance Var(X)
 */
export const hypergeometricVariance = (N: number, K: number, n: number): number => {
  if (!isValidHypergeometricParams(N, K, n)) return NaN;
  if (N === 1) return 0;

  return n * (K / N) * (1 - K / N) * ((N - n) / (N - 1));
};

/**
 * Hypergeometric Quantile Function
 * Returns the smallest integer x such that P(X <= x) >= q
 */
export const hypergeometricQuantile = (q: number, N: number, K: number, n: number): number => {
  if (q < 0 || q > 1 || !isValidHypergeometricParams(N, K, n)) return NaN;
  if (q === 0) return Math.max(0, n - (N - K));
  if (q === 1) return Math.min(n, K);

  let cumulative = 0;
  const minX = Math.max(0, n - (N - K));
  const maxX = Math.min(n, K);

  for (let x = minX; x <= maxX; x++) {
    cumulative += hypergeometricPMF(x, N, K, n);
    if (cumulative >= q) return x;
  }
  return maxX;
};

// --- Beta Distribution ---

/**
 * Beta function B(alpha, beta)
 * B(a, b) = Gamma(a) * Gamma(b) / Gamma(a + b)
 */
export const betaFunction = (alpha: number, beta: number): number => {
  if (alpha <= 0 || beta <= 0) return NaN;

  const gammaAlpha = gammaFunction(alpha);
  const gammaBeta = gammaFunction(beta);
  const gammaSum = gammaFunction(alpha + beta);

  if (
    !isFinite(gammaAlpha) ||
    !isFinite(gammaBeta) ||
    !isFinite(gammaSum) ||
    gammaSum === 0
  ) {
    return NaN;
  }

  return (gammaAlpha * gammaBeta) / gammaSum;
};

/**
 * Beta Probability Density Function f(x)
 * Support: 0 <= x <= 1
 */
export const betaPDF = (x: number, alpha: number, beta: number): number => {
  if (alpha <= 0 || beta <= 0) return 0;
  if (x < 0 || x > 1) return 0;

  // Boundary behavior
  if (x === 0) {
    if (alpha < 1) return Infinity;
    if (alpha === 1) {
      const b = betaFunction(alpha, beta);
      return b > 0 ? 1 / b : 0;
    }
    return 0;
  }

  if (x === 1) {
    if (beta < 1) return Infinity;
    if (beta === 1) {
      const b = betaFunction(alpha, beta);
      return b > 0 ? 1 / b : 0;
    }
    return 0;
  }

  const betaVal = betaFunction(alpha, beta);
  if (!isFinite(betaVal) || betaVal <= 0) return 0;

  return Math.pow(x, alpha - 1) * Math.pow(1 - x, beta - 1) / betaVal;
};

/**
 * Beta Cumulative Distribution Function P(X <= x)
 * Computed numerically by integrating PDF from 0 to x.
 */
export const betaCDF = (x: number, alpha: number, beta: number): number => {
  if (alpha <= 0 || beta <= 0) return 0;
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  const epsilon = 1e-6;
  const start = alpha < 1 ? epsilon : 0;
  const end = x;

  const cdf = numericalIntegrate(
    (t) => betaPDF(t, alpha, beta),
    start,
    end,
    500
  );

  if (cdf < 0) return 0;
  if (cdf > 1) return 1;
  return cdf;
};

/**
 * Beta Probability over an interval P(x1 <= X <= x2)
 */
export const betaInterval = (
  x1: number,
  x2: number,
  alpha: number,
  beta: number
): number => {
  if (x1 > x2) {
    const temp = x1;
    x1 = x2;
    x2 = temp;
  }

  const left = Math.max(0, x1);
  const right = Math.min(1, x2);

  if (left >= right) return 0;

  return betaCDF(right, alpha, beta) - betaCDF(left, alpha, beta);
};

/**
 * Beta Expected Value E[X]
 */
export const betaExpectedValue = (alpha: number, beta: number): number => {
  if (alpha <= 0 || beta <= 0) return NaN;
  return alpha / (alpha + beta);
};

/**
 * Beta Variance Var(X)
 */
export const betaVariance = (alpha: number, beta: number): number => {
  if (alpha <= 0 || beta <= 0) return NaN;
  const sum = alpha + beta;
  return (alpha * beta) / (sum * sum * (sum + 1));
};

/**
 * Beta Quantile Function
 * Returns x such that P(X <= x) = q
 */
export const betaQuantile = (q: number, alpha: number, beta: number): number => {
  if (q < 0 || q > 1 || alpha <= 0 || beta <= 0) return NaN;
  if (q === 0) return 0;
  if (q === 1) return 1;

  let low = 0;
  let high = 1;

  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    const cdf = betaCDF(mid, alpha, beta);

    if (cdf < q) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
};

// --- Multinomial Distribution ---

/**
 * Validates multinomial probability vector
 */
const isValidProbabilityVector = (probabilities: number[]): boolean => {
  if (!Array.isArray(probabilities) || probabilities.length < 2) return false;
  if (probabilities.some((p) => !Number.isFinite(p) || p < 0 || p > 1)) return false;

  const sum = probabilities.reduce((acc, p) => acc + p, 0);
  return Math.abs(sum - 1) < 1e-8;
};

/**
 * Validates multinomial count vector
 */
const isValidCountVector = (counts: number[]): boolean => {
  if (!Array.isArray(counts) || counts.length < 2) return false;
  return counts.every((x) => Number.isInteger(x) && x >= 0);
};

/**
 * Multinomial Probability Mass Function
 * P(X1=x1, ..., Xk=xk)
 */
export const multinomialPMF = (counts: number[], probabilities: number[]): number => {
  if (!isValidCountVector(counts) || !isValidProbabilityVector(probabilities)) return 0;
  if (counts.length !== probabilities.length) return 0;

  const n = counts.reduce((acc, x) => acc + x, 0);

  let logProb = logFactorial(n);

  for (let i = 0; i < counts.length; i++) {
    const xi = counts[i];
    const pi = probabilities[i];

    logProb -= logFactorial(xi);

    if (pi === 0) {
      if (xi > 0) return 0;
      continue;
    }

    logProb += xi * Math.log(pi);
  }

  return Math.exp(logProb);
};

/**
 * Multinomial Expected Counts E[Xi] = n * pi
 */
export const multinomialExpectedCounts = (n: number, probabilities: number[]): number[] => {
  if (!Number.isInteger(n) || n < 0 || !isValidProbabilityVector(probabilities)) return [];
  return probabilities.map((p) => n * p);
};

/**
 * Multinomial Variances Var(Xi) = n * pi * (1 - pi)
 */
export const multinomialVariances = (n: number, probabilities: number[]): number[] => {
  if (!Number.isInteger(n) || n < 0 || !isValidProbabilityVector(probabilities)) return [];
  return probabilities.map((p) => n * p * (1 - p));
};

/**
 * Multinomial Covariance Cov(Xi, Xj) = -n * pi * pj
 */
export const multinomialCovariance = (
  n: number,
  probabilities: number[],
  i: number,
  j: number
): number => {
  if (!Number.isInteger(n) || n < 0 || !isValidProbabilityVector(probabilities)) return NaN;
  if (i < 0 || j < 0 || i >= probabilities.length || j >= probabilities.length) return NaN;
  if (i === j) return n * probabilities[i] * (1 - probabilities[i]);
  return -n * probabilities[i] * probabilities[j];
};

// --- Chi-Square Distribution ---

/**
 * Chi-Square Probability Density Function f(x)
 * Chi-Square(v) = Gamma(alpha = v/2, lambda = 1/2)
 * @param x Value (x >= 0)
 * @param df Degrees of freedom (df > 0)
 */
export const chiSquarePDF = (x: number, df: number): number => {
  if (df <= 0) return 0;
  return gammaPDF(x, df / 2, 1 / 2);
};

/**
 * Chi-Square Cumulative Distribution Function P(X <= x)
 */
export const chiSquareCDF = (x: number, df: number): number => {
  if (df <= 0) return 0;
  return gammaCDF(x, df / 2, 1 / 2);
};

/**
 * Chi-Square Probability over an interval P(x1 <= X <= x2)
 */
export const chiSquareInterval = (x1: number, x2: number, df: number): number => {
  if (df <= 0) return 0;
  return gammaInterval(x1, x2, df / 2, 1 / 2);
};

/**
 * Chi-Square Expected Value E[X]
 */
export const chiSquareExpectedValue = (df: number): number => {
  if (df <= 0) return NaN;
  return df;
};

/**
 * Chi-Square Variance Var(X)
 */
export const chiSquareVariance = (df: number): number => {
  if (df <= 0) return NaN;
  return 2 * df;
};

/**
 * Chi-Square Quantile Function
 * Returns x such that P(X <= x) = q
 */
export const chiSquareQuantile = (q: number, df: number): number => {
  if (q < 0 || q > 1 || df <= 0) return NaN;
  if (q === 0) return 0;
  if (q === 1) return Infinity;

  let low = 0;
  let high = Math.max(df + 10 * Math.sqrt(2 * df), 10);

  // Expand high if necessary
  while (chiSquareCDF(high, df) < q) {
    high *= 2;
  }

  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (chiSquareCDF(mid, df) < q) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
};

// --- Discrete Uniform Distribution ---

/**
 * Checks whether discrete uniform bounds are valid
 * Support: {a, a+1, ..., b}, where a and b are integers and a <= b
 */
const isValidDiscreteUniformParams = (a: number, b: number): boolean => {
  return Number.isInteger(a) && Number.isInteger(b) && a <= b;
};

/**
 * Discrete Uniform Probability Mass Function P(X = x)
 */
export const discreteUniformPMF = (x: number, a: number, b: number): number => {
  if (!isValidDiscreteUniformParams(a, b)) return 0;
  if (!Number.isInteger(x)) return 0;
  if (x < a || x > b) return 0;

  return 1 / (b - a + 1);
};

/**
 * Discrete Uniform Cumulative Distribution Function P(X <= x)
 */
export const discreteUniformCDF = (x: number, a: number, b: number): number => {
  if (!isValidDiscreteUniformParams(a, b)) return 0;
  if (x < a) return 0;
  if (x >= b) return 1;

  return (Math.floor(x) - a + 1) / (b - a + 1);
};

/**
 * Discrete Uniform Expected Value E[X]
 */
export const discreteUniformExpectedValue = (a: number, b: number): number => {
  if (!isValidDiscreteUniformParams(a, b)) return NaN;
  return (a + b) / 2;
};

/**
 * Discrete Uniform Variance Var(X)
 */
export const discreteUniformVariance = (a: number, b: number): number => {
  if (!isValidDiscreteUniformParams(a, b)) return NaN;

  const n = b - a + 1;
  return (n * n - 1) / 12;
};

/**
 * Discrete Uniform Quantile Function
 */
export const discreteUniformQuantile = (q: number, a: number, b: number): number => {
  if (q < 0 || q > 1 || !isValidDiscreteUniformParams(a, b)) return NaN;
  if (q === 0) return a;
  if (q === 1) return b;

  const n = b - a + 1;
  const index = Math.ceil(q * n) - 1;
  return a + Math.max(0, Math.min(index, n - 1));
};

// --- Student's t Distribution ---

/**
 * Student's t Probability Density Function f(x)
 * @param x Value
 * @param df Degrees of freedom (df > 0) => in Turksih (Serbestlik Derecesi)
 */
export const studentTPDF = (x: number, df: number): number => {
  if (df <= 0) return 0;

  const numerator = gammaFunction((df + 1) / 2);
  const denominator = Math.sqrt(df * Math.PI) * gammaFunction(df / 2);

  if (!isFinite(numerator) || !isFinite(denominator) || denominator === 0) {
    return 0;
  }

  return (
    (numerator / denominator) *
    Math.pow(1 + (x * x) / df, -(df + 1) / 2)
  );
};

/**
 * Student's t Cumulative Distribution Function P(X <= x)
 * Computed numerically using symmetry and PDF integration.
 */
export const studentTCDF = (x: number, df: number): number => {
  if (df <= 0) return 0;
  if (x === 0) return 0.5;

  const absX = Math.abs(x);
  const area = numericalIntegrate(
    (t) => studentTPDF(t, df),
    0,
    absX,
    600
  );

  const cdf = x > 0 ? 0.5 + area : 0.5 - area;

  if (cdf < 0) return 0;
  if (cdf > 1) return 1;
  return cdf;
};

/**
 * Student's t Probability over an interval P(x1 <= X <= x2)
 */
export const studentTInterval = (x1: number, x2: number, df: number): number => {
  if (df <= 0) return 0;

  if (x1 > x2) {
    const temp = x1;
    x1 = x2;
    x2 = temp;
  }

  return studentTCDF(x2, df) - studentTCDF(x1, df);
};

/**
 * Student's t Expected Value E[X]
 * Defined only for df > 1
 */
export const studentTExpectedValue = (df: number): number => {
  if (df <= 1) return NaN;
  return 0;
};

/**
 * Student's t Variance Var(X)
 * df > 2 => df / (df - 2)
 * 1 < df <= 2 => Infinity
 * df <= 1 => undefined (NaN)
 */
export const studentTVariance = (df: number): number => {
  if (df <= 1) return NaN;
  if (df <= 2) return Infinity;
  return df / (df - 2);
};

/**
 * Student's t Quantile Function
 */
export const studentTQuantile = (q: number, df: number): number => {
  if (q < 0 || q > 1 || df <= 0) return NaN;
  if (q === 0) return -Infinity;
  if (q === 1) return Infinity;
  if (q === 0.5) return 0;

  // For df = 1, it's exact Cauchy
  if (df === 1) {
    return Math.tan(Math.PI * (q - 0.5));
  }

  // General Bisection
  let sdApprox = df > 2 ? Math.sqrt(df / (df - 2)) : 3;
  let low = -10 * sdApprox;
  let high = 10 * sdApprox;

  while (studentTCDF(low, df) > q) low *= 2;
  while (studentTCDF(high, df) < q) high *= 2;

  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (studentTCDF(mid, df) < q) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
};

// --- Skellam Distribution ---

/**
 * Modified Bessel function of the first kind for non-negative integer order.
 * Uses power series expansion:
 * I_n(x) = sum_{m=0}^{∞} (1 / (m! (m+n)!)) * (x/2)^(2m+n)
 */
export const modifiedBesselIInteger = (order: number, x: number): number => {
  if (!Number.isInteger(order) || order < 0) return NaN;
  if (x < 0) return NaN;

  if (x === 0) {
    return order === 0 ? 1 : 0;
  }

  let term = Math.pow(x / 2, order) / factorial(order);
  let sum = term;

  for (let m = 0; m < 200; m++) {
    const nextMultiplier = (x * x) / 4 / ((m + 1) * (m + order + 1));
    term *= nextMultiplier;
    sum += term;

    if (Math.abs(term) < 1e-14 * Math.abs(sum)) break;
  }

  return sum;
};

/**
 * Skellam Probability Mass Function P(X = k)
 * X = Y1 - Y2, where Y1 ~ Poisson(mu1), Y2 ~ Poisson(mu2), independent
 */
export const skellamPMF = (k: number, mu1: number, mu2: number): number => {
  if (!Number.isInteger(k) || mu1 <= 0 || mu2 <= 0) return 0;

  const besselArg = 2 * Math.sqrt(mu1 * mu2);
  const besselVal = modifiedBesselIInteger(Math.abs(k), besselArg);

  if (!isFinite(besselVal)) return 0;

  const logRatioPart = 0.5 * k * Math.log(mu1 / mu2);
  const expPart = -(mu1 + mu2);

  return Math.exp(expPart + logRatioPart) * besselVal;
};

/**
 * Helper: approximate practical support bounds for Skellam sums.
 * Uses mean ± 10 sd plus a small margin.
 */
const skellamSupportBounds = (mu1: number, mu2: number): { minK: number; maxK: number } => {
  const mean = mu1 - mu2;
  const sd = Math.sqrt(mu1 + mu2);

  return {
    minK: Math.floor(mean - 10 * sd - 10),
    maxK: Math.ceil(mean + 10 * sd + 10)
  };
};

/**
 * Skellam Cumulative Distribution Function P(X <= k)
 * Computed by summing PMF over a wide practical support range.
 */
export const skellamCDF = (k: number, mu1: number, mu2: number): number => {
  if (mu1 <= 0 || mu2 <= 0) return 0;

  k = Math.floor(k);

  const { minK, maxK } = skellamSupportBounds(mu1, mu2);

  if (k < minK) return 0;
  if (k >= maxK) return 1;

  let cdf = 0;
  for (let i = minK; i <= k; i++) {
    cdf += skellamPMF(i, mu1, mu2);
  }

  if (cdf < 0) return 0;
  if (cdf > 1) return 1;
  return cdf;
};

/**
 * Skellam Expected Value E[X]
 */
export const skellamExpectedValue = (mu1: number, mu2: number): number => {
  if (mu1 <= 0 || mu2 <= 0) return NaN;
  return mu1 - mu2;
};

/**
 * Skellam Variance Var(X)
 */
export const skellamVariance = (mu1: number, mu2: number): number => {
  if (mu1 <= 0 || mu2 <= 0) return NaN;
  return mu1 + mu2;
};

/**
 * Skellam Quantile Function
 */
export const skellamQuantile = (q: number, mu1: number, mu2: number): number => {
  if (q < 0 || q > 1 || mu1 <= 0 || mu2 <= 0) return NaN;

  const bounds = skellamSupportBounds(mu1, mu2);
  if (q === 0) return bounds.minK;
  if (q === 1) return bounds.maxK;

  let cumulative = 0;
  for (let k = bounds.minK; k <= bounds.maxK; k++) {
    cumulative += skellamPMF(k, mu1, mu2);
    if (cumulative >= q) return k;
  }
  return bounds.maxK;
};

// --- F Distribution ---

/**
 * F Distribution Probability Density Function f(x)
 * @param x Value (x > 0)
 * @param d1 Numerator degrees of freedom (d1 > 0)
 * @param d2 Denominator degrees of freedom (d2 > 0)
 */
export const fDistributionPDF = (x: number, d1: number, d2: number): number => {
  if (x <= 0 || d1 <= 0 || d2 <= 0) return 0;

  const a = d1 / 2;
  const b = d2 / 2;
  const betaVal = betaFunction(a, b);

  if (!isFinite(betaVal) || betaVal <= 0) return 0;

  const coeff = Math.pow(d1 / d2, a) / betaVal;
  const part1 = Math.pow(x, a - 1);
  const part2 = Math.pow(1 + (d1 / d2) * x, -(d1 + d2) / 2);

  return coeff * part1 * part2;
};

/**
 * F Distribution Cumulative Distribution Function P(X <= x)
 * Computed numerically by integrating PDF from 0 to x.
 */
export const fDistributionCDF = (x: number, d1: number, d2: number): number => {
  if (d1 <= 0 || d2 <= 0) return 0;
  if (x <= 0) return 0;

  const epsilon = 1e-6;
  const start = d1 < 2 ? epsilon : 0;

  const cdf = numericalIntegrate(
    (t) => fDistributionPDF(t, d1, d2),
    start,
    x,
    600
  );

  if (cdf < 0) return 0;
  if (cdf > 1) return 1;
  return cdf;
};

/**
 * F Distribution Probability over an interval P(x1 <= X <= x2)
 */
export const fDistributionInterval = (
  x1: number,
  x2: number,
  d1: number,
  d2: number
): number => {
  if (x1 > x2) {
    const temp = x1;
    x1 = x2;
    x2 = temp;
  }

  const left = Math.max(0, x1);
  const right = Math.max(0, x2);

  if (left >= right) return 0;

  return fDistributionCDF(right, d1, d2) - fDistributionCDF(left, d1, d2);
};

/**
 * F Distribution Expected Value E[X]
 * Defined only for d2 > 2
 */
export const fDistributionExpectedValue = (d1: number, d2: number): number => {
  if (d1 <= 0 || d2 <= 2) return NaN;
  return d2 / (d2 - 2);
};

/**
 * F Distribution Variance Var(X)
 * Defined only for d2 > 4
 */
export const fDistributionVariance = (d1: number, d2: number): number => {
  if (d1 <= 0 || d2 <= 4) return NaN;

  return (
    (2 * d2 * d2 * (d1 + d2 - 2)) /
    (d1 * Math.pow(d2 - 2, 2) * (d2 - 4))
  );
};

/**
 * F Distribution Quantile Function
 */
export const fDistributionQuantile = (q: number, d1: number, d2: number): number => {
  if (q < 0 || q > 1 || d1 <= 0 || d2 <= 0) return NaN;
  if (q === 0) return 0;
  if (q === 1) return Infinity;

  let low = 0;
  let high = d2 > 2 ? Math.max((d2 / (d2 - 2)) * 10, 100) : 1000;

  while (fDistributionCDF(high, d1, d2) < q) {
    high *= 2;
  }

  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (fDistributionCDF(mid, d1, d2) < q) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
};