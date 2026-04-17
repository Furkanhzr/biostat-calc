export function getDeterministicFormula(distributionName: string): string | null {
  const key = distributionName.toLowerCase().trim();
  
  if (key.includes('normal')) return 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{1}{2}\\left(\\frac{x-\\mu}{\\sigma}\\right)^2}';
  if (key.includes('poisson')) return 'P(X = k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}';
  if (key.includes('binom')) return 'P(X = k) = \\binom{n}{k} p^k (1-p)^{n-k}';
  if (key.includes('bernoulli')) return 'P(X = x) = p^x (1-p)^{1-x}';
  if (key.includes('geometrik') || key.includes('geometric')) return 'P(X = k) = (1-p)^{k-1}p';
  if (key.includes('hipergeometrik') || key.includes('hypergeometric')) return 'P(X = k) = \\frac{\\binom{K}{k} \\binom{N-K}{n-k}}{\\binom{N}{n}}';
  if (key.includes('negatif binom') || key.includes('negative binomial')) return 'P(X = k) = \\binom{k+r-1}{k} (1-p)^k p^r';
  if (key.includes('ayrık düzgün') || key.includes('discrete uniform')) return 'P(X = x) = \\frac{1}{b-a+1}';
  if (key.includes('skellam')) return 'P(K = k) = e^{-(\\mu_1+\\mu_2)} \\left(\\frac{\\mu_1}{\\mu_2}\\right)^{k/2} I_k(2\\sqrt{\\mu_1 \\mu_2})';
  
  if (key.includes('üstel') || key.includes('exponential')) return 'f(x) = \\lambda e^{-\\lambda x}';
  if (key.includes('sürekli tekdüze') || key.includes('continuous uniform')) return 'f(x) = \\frac{1}{b-a}';
  if (key.includes('gamma')) return 'f(x) = \\frac{\\lambda^\\alpha x^{\\alpha-1} e^{-\\lambda x}}{\\Gamma(\\alpha)}';
  if (key.includes('erlang')) return 'f(x) = \\frac{\\lambda^k x^{k-1} e^{-\\lambda x}}{(k-1)!}';
  if (key.includes('beta')) return 'f(x) = \\frac{x^{\\alpha-1}(1-x)^{\\beta-1}}{B(\\alpha,\\beta)}';
  if (key.includes('ki-kare') || key.includes('chi-square')) return 'f(x) = \\frac{x^{(k/2)-1} e^{-x/2}}{2^{k/2} \\Gamma(k/2)}';
  if (key.includes('student') || key.includes('t-dağılım') || key.includes('t-distribution')) return 'f(t) = \\frac{\\Gamma((\\nu+1)/2)}{\\sqrt{\\nu\\pi}\\Gamma(\\nu/2)} \\left(1+\\frac{t^2}{\\nu}\\right)^{-(\\nu+1)/2}';
  if (key.includes('f dağılımı') || key.includes('f distribution')) return 'f(x) = \\frac{\\sqrt{\\frac{(d_1 x)^{d_1} d_2^{d_2}}{(d_1 x + d_2)^{d_1+d_2}}}}{x B(\\frac{d_1}{2}, \\frac{d_2}{2})}';
  if (key.includes('multinomial')) return 'P(X_1=k_1, \\dots) = \\frac{n!}{k_1! \\dots k_m!} p_1^{k_1} \\dots p_m^{k_m}';

  return null;
}
