module.exports = {
  displayName: 'extensions',
  preset: '../../jest.preset.cjs',
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
  ],
  testEnvironment: 'jsdom',
  coverageDirectory: '../../coverage/libs/extensions',
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  setupFilesAfterEnv: ['<rootDir>/../../apps/chrome-extension/src/tests/setup.ts'],
}
