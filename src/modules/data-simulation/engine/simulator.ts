import type { ColumnDistributionConfig, Dataset } from '../types/simulation';
import { generateNormal, generatePoisson, generateUniform, generateBernoulli, generateBinomial, generateGeometric, generateExponential, generateGamma, generateErlang, generateNegativeBinomial, generateHypergeometric, generateMultinomial, generateDiscreteUniform, generateSkellam, generateBeta, generateChiSquare, generateTDistribution, generateFDistribution } from '../../../lib/math/simulation';

/**
 * Pure, asynchronous orchestrator for dataset generation.
 * This separates the heavy rendering and looping from the UI/React lifecycle.
 * In the future, this can be easily wrapped in a WebWorker without modifying math logic.
 * 
 * @param rows Number of rows to generate
 * @param cols Number of columns
 * @param configs Validated active column configurations
 * @returns Promise resolving to a full Dataset matrix
 */
export const generateDataset = async (
  rows: number,
  cols: number,
  configs: ColumnDistributionConfig[]
): Promise<Dataset> => {
  return new Promise((resolve, reject) => {
    try {
      const data: Dataset = [];

      const parsedConfigs = configs.map(c => {
        if (c.distribution === 'multinomial') {
          return {
            ...c,
            parsedProbs: String(c.parameters.probabilities || '')
              .split(',')
              .map(s => Number(s.trim()))
              .filter(n => Number.isFinite(n) && n >= 0)
          } as any;
        }
        return c;
      });

      for (let r = 0; r < rows; r++) {
        const rowData: (number | string)[] = [];

        for (let c = 0; c < cols; c++) {
          const colConfig = parsedConfigs[c];
          let val: number | string = 0;

          switch (colConfig.distribution) {
            case 'normal':
              val = generateNormal(Number(colConfig.parameters.mean), Number(colConfig.parameters.sd));
              break;
            case 'poisson':
              val = generatePoisson(Number(colConfig.parameters.lambda));
              break;
            case 'uniform':
              val = generateUniform(Number(colConfig.parameters.min), Number(colConfig.parameters.max));
              break;
            case 'bernoulli':
              val = generateBernoulli(Number(colConfig.parameters.p));
              break;
            case 'binomial':
              val = generateBinomial(Number(colConfig.parameters.n), Number(colConfig.parameters.p));
              break;
            case 'geometric':
              val = generateGeometric(Number(colConfig.parameters.p));
              break;
            case 'exponential':
              val = generateExponential(Number(colConfig.parameters.lambda));
              break;
            case 'gamma':
              val = generateGamma(Number(colConfig.parameters.alpha), Number(colConfig.parameters.lambda));
              break;
            case 'erlang':
              val = generateErlang(Number(colConfig.parameters.k), Number(colConfig.parameters.lambda));
              break;
            case 'negative_binomial':
              val = generateNegativeBinomial(Number(colConfig.parameters.r), Number(colConfig.parameters.p));
              break;
            case 'hypergeometric':
              val = generateHypergeometric(Number(colConfig.parameters.N), Number(colConfig.parameters.K), Number(colConfig.parameters.n));
              break;
            case 'multinomial':
              val = generateMultinomial(Number(colConfig.parameters.n), colConfig.parsedProbs);
              break;
            case 'discrete_uniform':
              val = generateDiscreteUniform(Number(colConfig.parameters.min), Number(colConfig.parameters.max));
              break;
            case 'skellam':
              val = generateSkellam(Number(colConfig.parameters.mu1), Number(colConfig.parameters.mu2));
              break;
            case 'beta':
              val = generateBeta(Number(colConfig.parameters.alpha), Number(colConfig.parameters.beta));
              break;
            case 'chi_square':
              val = generateChiSquare(Number(colConfig.parameters.df));
              break;
            case 't_distribution':
              val = generateTDistribution(Number(colConfig.parameters.df));
              break;
            case 'f_distribution':
              val = generateFDistribution(Number(colConfig.parameters.df1), Number(colConfig.parameters.df2));
              break;
          }

          rowData.push(val);
        }

        data.push(rowData);
      }

      resolve(data);
    } catch (err) {
      reject(err);
    }
  });
};
