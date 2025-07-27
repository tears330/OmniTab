/* eslint-env jest */
// Jest setup file for additional configurations
// This file is executed before each test file

// Mock Chrome APIs globally for all tests
const mockChrome = {
  storage: {
    local: {
      get: jest.fn((_keys, callback) => {
        callback({ firstRunCompleted: false });
      }),
      set: jest.fn(),
    },
    sync: {
      get: jest.fn((_keys, callback) => {
        callback({});
      }),
      set: jest.fn(),
    },
  },
  runtime: {
    getURL: jest.fn((path) => `chrome-extension://mock-id/${path}`),
    onMessage: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
  },
  tabs: {
    query: jest.fn(),
    get: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    create: jest.fn(),
  },
  commands: {
    onCommand: {
      addListener: jest.fn(),
    },
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(global as any).chrome = mockChrome;
