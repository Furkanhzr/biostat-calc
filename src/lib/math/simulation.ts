/**
 * Pure mathematical functions for random value generation (Simulations).
 * Keeps calculation logic separate from UI and React hooks.
 */

/**
 * Generates a random number from a Uniform distribution between min and max.
 * @param min Minimum boundary
 * @param max Maximum boundary
 * @returns A random number in [min, max)
 */
export const generateUniform = (min: number, max: number): number => {
  if (min > max) {
    throw new Error('Min cannot be greater than max');
  }
  return Math.random() * (max - min) + min;
};

/**
 * Generates a random number from a Normal distribution using the Box-Muller transform.
 * @param mean The mean (μ)
 * @param sd Standard deviation (σ)
 * @returns A random number from N(mean, sd^2)
 */
export const generateNormal = (mean: number, sd: number): number => {
  if (sd <= 0) {
    throw new Error('Standard deviation must be strictly positive');
  }
  
  let u1 = 0, u2 = 0;
  // Math.random() returns a value in [0, 1), we need (0, 1] for log
  while (u1 === 0) u1 = Math.random();
  while (u2 === 0) u2 = Math.random();

  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  
  return z0 * sd + mean;
};

/**
 * Generates a random number from a Poisson distribution using Knuth's algorithm.
 * Note: Knuth's algorithm time complexity is linear in lambda, O(lambda).
 * For very large lambdas, a different approximation (like Normal) can be used, 
 * but for typical biostat calculations this is sufficient.
 * @param lambda Expected rate (λ)
 * @returns A random non-negative integer
 */
export const generatePoisson = (lambda: number): number => {
  if (lambda <= 0) {
    throw new Error('Lambda must be strictly positive');
  }

  // Fallback to normal approximation for very large lambdas to prevent performance issues
  // since the loop would run lambda times.
  if (lambda > 500) {
    const normalApprox = generateNormal(lambda, Math.sqrt(lambda));
    return Math.max(0, Math.round(normalApprox));
  }

  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1.0;
  
  do {
    k++;
    p *= Math.random();
  } while (p > L);

  return k - 1;
};

/**
 * Generates a random number from a Bernoulli distribution.
 * @param p Probability of success
 * @returns 1 for success, 0 for failure
 */
export const generateBernoulli = (p: number): number => {
  if (p < 0 || p > 1) {
    throw new Error('Probability p must be between 0 and 1');
  }
  return Math.random() < p ? 1 : 0;
};

/**
 * Generates a random number from a Binomial distribution.
 * @param n Number of trials
 * @param p Probability of success
 * @returns Number of successes
 */
export const generateBinomial = (n: number, p: number): number => {
  if (n <= 0 || !Number.isInteger(n)) {
    throw new Error('Number of trials n must be a positive integer');
  }
  if (p < 0 || p > 1) {
    throw new Error('Probability p must be between 0 and 1');
  }
  
  let successes = 0;
  for (let i = 0; i < n; i++) {
    if (Math.random() < p) {
      successes++;
    }
  }
  return successes;
};

/**
 * Generates a random number from a Geometric distribution.
 * Represents the number of trials needed to get the first success (support: k >= 1).
 * @param p Probability of success
 * @returns Number of trials
 */
export const generateGeometric = (p: number): number => {
  if (p <= 0 || p > 1) {
    throw new Error('Probability p must be in (0, 1]');
  }
  return Math.ceil(Math.log(Math.random()) / Math.log(1 - p));
};

/**
 * Generates a random number from an Exponential distribution.
 * @param lambda Rate parameter (λ > 0)
 * @returns A random number >= 0
 */
export const generateExponential = (lambda: number): number => {
  if (lambda <= 0) {
    throw new Error('Lambda must be strictly positive');
  }
  let u = Math.random();
  while (u === 0) u = Math.random(); // avoid log(0)
  return -Math.log(u) / lambda;
};

/**
 * Generates a random number from a Gamma distribution using Marsaglia and Tsang method.
 * @param alpha Shape parameter (α > 0)
 * @param lambda Rate parameter (λ > 0)
 * @returns A random number >= 0
 */
export const generateGamma = (alpha: number, lambda: number): number => {
  if (alpha <= 0 || lambda <= 0) {
    throw new Error('Alpha and lambda must be strictly positive');
  }

  if (alpha < 1) {
    // Ahrens-Dieter algorithm for alpha < 1
    while (true) {
      const u = Math.random();
      const b = (Math.E + alpha) / Math.E;
      const p = b * u;
      if (p <= 1) {
        const x = Math.pow(p, 1 / alpha);
        const u2 = Math.random();
        if (u2 <= Math.exp(-x)) {
          return x / lambda;
        }
      } else {
        const x = -Math.log((b - p) / alpha);
        const u2 = Math.random();
        if (u2 <= Math.pow(x, alpha - 1)) {
          return x / lambda;
        }
      }
    }
  }

  // Marsaglia and Tsang method for alpha >= 1
  const d = alpha - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  while (true) {
    let x = 0, v = 0;
    do {
      x = generateNormal(0, 1);
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = Math.random();
    const x2 = x * x;
    if (
      u < 1 - 0.0331 * x2 * x2 ||
      Math.log(u) < 0.5 * x2 + d * (1 - v + Math.log(v))
    ) {
      return (d * v) / lambda;
    }
  }
};

/**
 * Generates a random number from an Erlang distribution.
 * @param k Shape parameter (integer k > 0)
 * @param lambda Rate parameter (λ > 0)
 * @returns A random number >= 0
 */
export const generateErlang = (k: number, lambda: number): number => {
  if (!Number.isInteger(k) || k <= 0) {
    throw new Error('Shape parameter k must be a positive integer');
  }
  if (lambda <= 0) {
    throw new Error('Rate parameter lambda must be strictly positive');
  }
  
  if (k < 15) {
    let sum = 0;
    for (let i = 0; i < k; i++) {
        sum += generateExponential(lambda);
    }
    return sum;
  }
  
  return generateGamma(k, lambda);
};

/**
 * Generates a random number from a Negative Binomial distribution.
 * Representing the number of failures before r successes.
 * @param r Target number of successes (r > 0)
 * @param p Probability of success (0 < p <= 1)
 * @returns Number of failures >= 0
 */
export const generateNegativeBinomial = (r: number, p: number): number => {
  if (!Number.isInteger(r) || r <= 0) {
    throw new Error('Target successes r must be a positive integer');
  }
  if (p <= 0 || p > 1) {
    throw new Error('Probability p must be in (0, 1]');
  }
  let failures = 0;
  let successes = 0;
  while (successes < r) {
    if (Math.random() < p) {
      successes++;
    } else {
      failures++;
    }
  }
  return failures;
};

/**
 * Generates a random number from a Hypergeometric distribution.
 * @param N Population size
 * @param K Number of success states in the population
 * @param n Number of draws (sample size)
 * @returns Number of successes drawn (x >= 0)
 */
export const generateHypergeometric = (N: number, K: number, n: number): number => {
  if (!Number.isInteger(N) || !Number.isInteger(K) || !Number.isInteger(n)) {
    throw new Error('N, K, n must be integers');
  }
  if (N <= 0 || K < 0 || K > N || n < 0 || n > N) {
    throw new Error('Invalid hypergeometric parameters');
  }
  
  let successes = 0;
  let pop = N;
  let availK = K;
  for (let i = 0; i < n; i++) {
    if (Math.random() < availK / pop) {
      successes++;
      availK--;
    }
    pop--;
  }
  return successes;
};

/**
 * Generates a random vector from a Multinomial distribution.
 * By default returns a comma separated string since cells in CSV can accept strings.
 * @param n Number of trials
 * @param probabilities Array of probabilities for each category
 * @returns String representation of category counts (e.g., "1, 2, 1")
 */
export const generateMultinomial = (n: number, probabilities: number[]): string => {
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error('Number of trials n must be a positive integer');
  }
  const counts = new Array(probabilities.length).fill(0);
  for (let i = 0; i < n; i++) {
    const u = Math.random();
    let cumulative = 0;
    for (let j = 0; j < probabilities.length; j++) {
      cumulative += probabilities[j];
      if (u <= cumulative) {
        counts[j]++;
        break;
      }
    }
  }
  return counts.join(', ');
};

/**
 * Generates a random number from a Discrete Uniform distribution.
 * @param a Lower bound (integer)
 * @param b Upper bound (integer)
 * @returns A random integer between a and b (inclusive)
 */
export const generateDiscreteUniform = (a: number, b: number): number => {
  if (!Number.isInteger(a) || !Number.isInteger(b)) {
    throw new Error('Bounds a and b must be integers');
  }
  if (a > b) {
    throw new Error('Lower bound cannot be greater than upper bound');
  }
  return Math.floor(Math.random() * (b - a + 1)) + a;
};

/**
 * Generates a random number from a Skellam distribution.
 * Representing the difference of two independent Poisson variables.
 * @param mu1 Expected value of first Poisson (mu1 > 0)
 * @param mu2 Expected value of second Poisson (mu2 > 0)
 * @returns Difference between Poisson variables
 */
export const generateSkellam = (mu1: number, mu2: number): number => {
  if (mu1 <= 0 || mu2 <= 0) {
    throw new Error('Poisson means must be strictly positive');
  }
  return generatePoisson(mu1) - generatePoisson(mu2);
};

/**
 * Generates a random number from a Beta distribution.
 * Uses relationship with Gamma distribution: X/(X+Y) where X~Gamma(alpha,1) and Y~Gamma(beta,1)
 * @param alpha Shape parameter 1 (alpha > 0)
 * @param beta Shape parameter 2 (beta > 0)
 * @returns A random float between 0 and 1
 */
export const generateBeta = (alpha: number, beta: number): number => {
  if (alpha <= 0 || beta <= 0) {
    throw new Error('Alpha and beta shape parameters must be strictly positive');
  }
  const x = generateGamma(alpha, 1);
  const y = generateGamma(beta, 1);
  if (x === 0 && y === 0) return 0.5; // prevent NaN in edge cases
  return x / (x + y);
};

/**
 * Generates a random number from a Chi-Square distribution.
 * Equivalent to Gamma(df/2, 0.5)
 * @param df Degrees of freedom (df > 0)
 * @returns A random positive float
 */
export const generateChiSquare = (df: number): number => {
  if (df <= 0) {
    throw new Error('Degrees of freedom must be strictly positive');
  }
  return generateGamma(df / 2, 0.5);
};

/**
 * Generates a random number from a Student's t-Distribution.
 * Generated from independent standard normal and chi-square variables.
 * @param df Degrees of freedom (df > 0)
 * @returns A random float
 */
export const generateTDistribution = (df: number): number => {
  if (df <= 0) {
    throw new Error('Degrees of freedom must be strictly positive');
  }
  const z = generateNormal(0, 1);
  const v = generateChiSquare(df);
  if (v === 0) return z; // prevent division by zero edge cases
  return z / Math.sqrt(v / df);
};

/**
 * Generates a random number from an F Distribution.
 * Generated from ratio of two scaled independent chi-square variables.
 * @param df1 Degrees of freedom 1 (numerator, > 0)
 * @param df2 Degrees of freedom 2 (denominator, > 0)
 * @returns A random positive float
 */
export const generateFDistribution = (df1: number, df2: number): number => {
  if (df1 <= 0 || df2 <= 0) {
    throw new Error('Degrees of freedom must be strictly positive');
  }
  const v1 = generateChiSquare(df1);
  const v2 = generateChiSquare(df2);
  if (v2 === 0) return 1.0; // prevent division by zero edge cases
  return (v1 / df1) / (v2 / df2);
};
