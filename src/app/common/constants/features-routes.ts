export const FeaturesRoutes = {
  Home: { path: '' },
  Auth: { path: 'auth' },
  Jobs: { path: 'jobs' },
  Companies: { path: 'companies' },
  Seeker: { path: 'seeker' },
  Company: { path: 'company' },
} as const;

export type FeatureKey = keyof typeof FeaturesRoutes;
