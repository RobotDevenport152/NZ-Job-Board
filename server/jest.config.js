/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testTimeout: 15000,
  testPathIgnorePatterns: ['/node_modules/', '/k6/'],
  collectCoverageFrom: ['src/**/*.ts', '!src/index.ts', '!src/scripts/**'],
  coverageThreshold: { global: { lines: 70, branches: 70 } },
};
