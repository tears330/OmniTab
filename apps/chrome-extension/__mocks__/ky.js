/* global jest */
// Mock implementation of ky for testing
const ky = {
  get: jest.fn().mockReturnValue(Promise.resolve({
    json: () => Promise.resolve({}),
    text: () => Promise.resolve(''),
  })),
  post: jest.fn().mockReturnValue(Promise.resolve({
    json: () => Promise.resolve({}),
    text: () => Promise.resolve(''),
  })),
  put: jest.fn().mockReturnValue(Promise.resolve({
    json: () => Promise.resolve({}),
    text: () => Promise.resolve(''),
  })),
  delete: jest.fn().mockReturnValue(Promise.resolve({
    json: () => Promise.resolve({}),
    text: () => Promise.resolve(''),
  })),
  create: jest.fn().mockReturnThis(),
  extend: jest.fn().mockReturnThis(),
}

export default ky
