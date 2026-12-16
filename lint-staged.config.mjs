const eslintIn = (name) => (files) => `pnpm --filter ${name} exec eslint --fix ${files.join(' ')}`;

export default {
  'apps/mobile/**/*.{ts,tsx,js}': eslintIn('@yemoja/mobile'),
  'apps/api/**/*.ts': eslintIn('@yemoja/api'),
  'packages/contract/**/*.ts': eslintIn('@yemoja/contract'),
  '*': 'prettier --write --ignore-unknown',
};
