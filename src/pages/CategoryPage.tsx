import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FunctionSquare, Activity } from 'lucide-react';

export const CategoryPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const isContinuous = categoryId === 'continuous';

  const distributions = isContinuous ? [
    {
      id: 'normal',
      path: '/distributions/normal',
      title: t('distributions.normal.title'),
      description: t('distributions.normal.description'),
      icon: <Activity size={32} color="var(--color-primary)" />
    },
    {
      id: 'uniform',
      path: '/distributions/uniform',
      title: t('distributions.uniform.title'),
      description: t('distributions.uniform.description'),
      icon: <Activity size={32} color="var(--color-primary)" />
    },
    {
      id: 'exponential',
      path: '/distributions/exponential',
      title: t('distributions.exponential.title'),
      description: t('distributions.exponential.description'),
      icon: <Activity size={32} color="var(--color-primary)" />
    },
    {
      id: 'erlang',
      path: '/distributions/erlang',
      title: t('distributions.erlang.title'),
      description: t('distributions.erlang.description'),
      icon: <Activity size={32} color="var(--color-primary)" />
    },
    {
      id: 'gamma',
      path: '/distributions/gamma',
      title: t('distributions.gamma.title'),
      description: t('distributions.gamma.description'),
      icon: <Activity size={32} color="var(--color-primary)" />
    },
    {
      id: 'beta',
      path: '/distributions/beta',
      title: t('distributions.beta.title'),
      description: t('distributions.beta.description'),
      icon: <Activity size={32} color="var(--color-primary)" />
    },
    {
      id: 'chi-square',
      path: '/distributions/chi-square',
      title: t('distributions.chi_square.title'),
      description: t('distributions.chi_square.description'),
      icon: <Activity size={32} color="var(--color-primary)" />
    },
    {
      id: 'student-t',
      path: '/distributions/student-t',
      title: t('distributions.student_t.title'),
      description: t('distributions.student_t.description'),
      icon: <Activity size={32} color="var(--color-primary)" />
    },
    {
      id: 'f-distribution',
      path: '/distributions/f-distribution',
      title: t('distributions.f_distribution.title'),
      description: t('distributions.f_distribution.description'),
      icon: <Activity size={32} color="var(--color-primary)" />
    }
  ] : [
    {
      id: 'poisson',
      path: '/distributions/poisson',
      title: t('distributions.poisson.title'),
      description: t('distributions.poisson.description'),
      icon: <FunctionSquare size={32} color="var(--color-primary)" />
    },
    {
      id: 'bernoulli',
      path: '/distributions/bernoulli',
      title: t('distributions.bernoulli.title'),
      description: t('distributions.bernoulli.description'),
      icon: <FunctionSquare size={32} color="var(--color-primary)" />
    },
    {
      id: 'binomial',
      path: '/distributions/binomial',
      title: t('distributions.binomial.title'),
      description: t('distributions.binomial.description'),
      icon: <FunctionSquare size={32} color="var(--color-primary)" />
    },

    {
      id: 'geometric',
      path: '/distributions/geometric',
      title: t('distributions.geometric.title'),
      description: t('distributions.geometric.description'),
      icon: <FunctionSquare size={32} color="var(--color-primary)" />
    },
    {
      id: 'negative-binomial',
      path: '/distributions/negative-binomial',
      title: t('distributions.negative_binomial.title'),
      description: t('distributions.negative_binomial.description'),
      icon: <FunctionSquare size={32} color="var(--color-primary)" />
    },
    {
      id: 'hypergeometric',
      path: '/distributions/hypergeometric',
      title: t('distributions.hypergeometric.title'),
      description: t('distributions.hypergeometric.description'),
      icon: <FunctionSquare size={32} color="var(--color-primary)" />
    },
    {
      id: 'multinomial',
      path: '/distributions/multinomial',
      title: t('distributions.multinomial.title'),
      description: t('distributions.multinomial.description'),
      icon: <FunctionSquare size={32} color="var(--color-primary)" />
    },
    {
      id: 'discrete-uniform',
      path: '/distributions/discrete-uniform',
      title: t('distributions.discrete_uniform.title'),
      description: t('distributions.discrete_uniform.description'),
      icon: <FunctionSquare size={32} color="var(--color-primary)" />
    },
    {
      id: 'skellam',
      path: '/distributions/skellam',
      title: t('distributions.skellam.title'),
      description: t('distributions.skellam.description'),
      icon: <FunctionSquare size={32} color="var(--color-primary)" />
    }
  ];
  return (
    <div className="container" style={{ marginTop: 'var(--space-6)' }}>
      <h2 style={{ marginBottom: 'var(--space-2)' }}>
        {isContinuous ? t('nav.continuous') : t('nav.discrete')}
      </h2>
      <p className="text-muted" style={{ marginBottom: 'var(--space-6)' }}>
        {t('home.select_module')}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 'var(--space-6)',
          gridAutoRows: '1fr', // CHANGED
        }}
      >
        {distributions.map((dist) => (
          <div
            key={dist.id}
            className="category-card"
            onClick={() => navigate(dist.path)}
          >
            <div className="category-card-icon">
              {dist.icon}
            </div>
            <div className="category-card-content">
              <h3>{dist.title}</h3>
              <p
                className="text-muted text-sm category-card-description"
                title={dist.description}
              >
                {dist.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <style>{`
      .category-card {
        display: flex;
        align-items: flex-start;
        gap: var(--space-4);
        padding: var(--space-6);
        background-color: var(--color-bg-card);
        border: 2px solid var(--color-border);
        border-radius: var(--radius-md);
        cursor: pointer;
        transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;

        height: clamp(150px, 18vw, 180px); /* CHANGED */
        box-sizing: border-box;
        width: 100%; /* NEW */
      }

      .category-card:hover {
        border-color: var(--color-primary);
        box-shadow: var(--shadow-md);
        transform: translateY(-2px);
      }

      .category-card-icon {
        flex-shrink: 0;
        padding: var(--space-3);
        background-color: var(--color-bg-main);
        border-radius: var(--radius-md);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .category-card-content {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }

      .category-card-content h3 {
        margin: 0 0 var(--space-2) 0;
        font-size: var(--font-size-xl);
        line-height: 1.25;

        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
      }

      .category-card-description {
        margin: 0;
        line-height: 1.45;

        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        overflow: hidden;
        word-break: break-word;
      }

      .text-sm {
        font-size: var(--font-size-sm);
      }

      @media (max-width: 640px) {
        .category-card {
          height: 140px; /* CHANGED */
          padding: var(--space-5);
          gap: var(--space-3);
        }

        .category-card-content h3 {
          font-size: var(--font-size-lg);
        }

        .category-card-description {
          -webkit-line-clamp: 2;
        }
      }
    `}</style>
    </div>
  );
  // return (
  //   <div className="container" style={{ marginTop: 'var(--space-6)' }}>
  //     <h2 style={{ marginBottom: 'var(--space-2)' }}>
  //       {isContinuous ? t('nav.continuous') : t('nav.discrete')}
  //     </h2>
  //     <p className="text-muted" style={{ marginBottom: 'var(--space-6)' }}>
  //       {t('home.select_module')}
  //     </p>

  //     <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-6)' }}>
  //       {distributions.map((dist) => (
  //         <div
  //           key={dist.id}
  //           className="category-card"
  //           onClick={() => navigate(dist.path)}
  //         >
  //           <div className="category-card-icon">
  //             {dist.icon}
  //           </div>
  //           <div className="category-card-content">
  //             <h3>{dist.title}</h3>
  //             <p className="text-muted text-sm">{dist.description}</p>
  //           </div>
  //         </div>
  //       ))}
  //     </div>

  //     <style>{`
  //       .category-card {
  //         display: flex;
  //         align-items: flex-start;
  //         gap: var(--space-4);
  //         padding: var(--space-6);
  //         background-color: var(--color-bg-card);
  //         border: 2px solid var(--color-border);
  //         border-radius: var(--radius-md);
  //         cursor: pointer;
  //         transition: all 0.2s;
  //       }

  //       .category-card:hover {
  //         border-color: var(--color-primary);
  //         box-shadow: var(--shadow-md);
  //         transform: translateY(-2px);
  //       }

  //       .category-card-icon {
  //         flex-shrink: 0;
  //         padding: var(--space-3);
  //         background-color: var(--color-bg-main);
  //         border-radius: var(--radius-md);
  //       }

  //       .category-card-content h3 {
  //         margin: 0 0 var(--space-2) 0;
  //         font-size: var(--font-size-xl);
  //       }

  //       .category-card-content p {
  //         margin: 0;
  //         line-height: 1.4;
  //       }

  //       .text-sm {
  //         font-size: var(--font-size-sm);
  //       }
  //     `}</style>
  //   </div>
  // );
};
