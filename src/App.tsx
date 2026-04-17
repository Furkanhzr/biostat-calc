import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { PoissonCalculator } from './modules/distributions/discrete/poisson/PoissonCalculator';
import { NormalCalculator } from './modules/distributions/continuous/normal/NormalCalculator';
import { BernoulliCalculator } from './modules/distributions/discrete/bernoulli/BernoulliCalculator';
import { BinomialCalculator } from './modules/distributions/discrete/binomial/BinomialCalculator';
import { UniformCalculator } from './modules/distributions/continuous/uniform/UniformCalculator';
import { ExponentialCalculator } from './modules/distributions/continuous/exponential/ExponentialCalculator';
import { GeometricCalculator } from './modules/distributions/discrete/geometric/GeometricCalculator';
import { ErlangCalculator } from './modules/distributions/continuous/erlang/ErlangCalculator';
import { NegativeBinomialCalculator } from './modules/distributions/discrete/negative-binomial/NegativeBinomialCalculator';
import { GammaCalculator } from './modules/distributions/continuous/gamma/GammaCalculator';
import { HypergeometricCalculator } from './modules/distributions/discrete/hypergeometric/HypergeometricCalculator';
import { BetaCalculator } from './modules/distributions/continuous/beta/BetaCalculator';
import { MultinomialCalculator } from './modules/distributions/discrete/multinomial/MultinomialCalculator';
import { ChiSquareCalculator } from './modules/distributions/continuous/chi-square/ChiSquareCalculator';
import { DiscreteUniformCalculator } from './modules/distributions/discrete/discrete-uniform/DiscreteUniformCalculator';
import { StudentTCalculator } from './modules/distributions/continuous/student-t/StudentTCalculator';
import { SkellamCalculator } from './modules/distributions/discrete/skellam/SkellamCalculator';
import { FDistributionCalculator } from './modules/distributions/continuous/f-distribution/FDistributionCalculator';
import { DataSimulationPage } from './modules/data-simulation/DataSimulationPage';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="categories/:categoryId" element={<CategoryPage />} />
          <Route path="distributions/poisson" element={<PoissonCalculator />} />
          <Route path="distributions/normal" element={<NormalCalculator />} />
          <Route path="distributions/bernoulli" element={<BernoulliCalculator />} />
          <Route path="distributions/binomial" element={<BinomialCalculator />} />
          <Route path="distributions/uniform" element={<UniformCalculator />} />
          <Route path="distributions/exponential" element={<ExponentialCalculator />} />
          <Route path="distributions/geometric" element={<GeometricCalculator />} />
          <Route path="distributions/erlang" element={<ErlangCalculator />} />
          <Route path="distributions/negative-binomial" element={<NegativeBinomialCalculator />} />
          <Route path="distributions/gamma" element={<GammaCalculator />} />
          <Route path="distributions/hypergeometric" element={<HypergeometricCalculator />} />
          <Route path="distributions/beta" element={<BetaCalculator />} />
          <Route path="distributions/multinomial" element={<MultinomialCalculator />} />
          <Route path="distributions/chi-square" element={<ChiSquareCalculator />} />
          <Route path="distributions/discrete-uniform" element={<DiscreteUniformCalculator />} />
          <Route path="distributions/student-t" element={<StudentTCalculator />} />
          <Route path="distributions/skellam" element={<SkellamCalculator />} />
          <Route path="distributions/f-distribution" element={<FDistributionCalculator />} />
          <Route path="simulation/dataset" element={<DataSimulationPage />} />
          {/* Catch all */}
          <Route path="*" element={<HomePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
