module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/tests/**/*.test.[jt]s?(x)'],
  setupFiles: ['<rootDir>/tests/setup.js'],
  collectCoverageFrom: [
    'src/domain/**/*.ts',
    'src/security/{bridge,generator}.ts',
    'src/services/import/**/*.ts',
    'src/repositories/**/*.ts',
  ],
  coverageDirectory: 'coverage',
  testPathIgnorePatterns: ['/node_modules/', '/.vendor/'],
  testTimeout: 20000,
};
