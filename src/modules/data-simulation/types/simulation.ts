export type DistributionType = 'normal' | 'poisson' | 'uniform' | 'bernoulli' | 'binomial' | 'geometric' | 'exponential' | 'gamma' | 'erlang' | 'negative_binomial' | 'hypergeometric' | 'multinomial' | 'discrete_uniform' | 'skellam' | 'beta' | 'chi_square' | 't_distribution' | 'f_distribution';

export type ConfigurationMode = 'global' | 'individual';

export interface ColumnDistributionConfig {
  id: string; // Unique identifier for the column
  name: string; // Column header name
  distribution: DistributionType; // Selected distribution
  parameters: {
    mean?: number; // Normal
    sd?: number; // Normal
    lambda?: number; // Poisson, Exponential, Gamma, Erlang
    min?: number; // Uniform
    max?: number; // Uniform
    p?: number; // Bernoulli, Binomial, Geometric, Negative Binomial
    n?: number; // Binomial, Hypergeometric, Multinomial
    alpha?: number; // Gamma
    k?: number; // Erlang
    r?: number; // Negative Binomial
    N?: number; // Hypergeometric
    K?: number; // Hypergeometric
    probabilities?: string; // Multinomial
    mu1?: number; // Skellam
    mu2?: number; // Skellam
    beta?: number; // Beta shape
    df?: number; // Chi-Square, Student's t
    df1?: number; // F-Distribution
    df2?: number; // F-Distribution
  };
}

export interface SimulationConfig {
  rows: number; // Matrix row count
  cols: number; // Matrix col count
  mode: ConfigurationMode;
  globalDistribution: ColumnDistributionConfig; // Used when mode === 'global'
  columnDistributions: ColumnDistributionConfig[]; // Used when mode === 'individual'
}

// 2D Array where [row][column] represents tabular data
export type Dataset = Array<Array<number | string>>;

export interface SimulationResult {
  data: Dataset; // Full generated data
  headers: string[]; // Column names
}
