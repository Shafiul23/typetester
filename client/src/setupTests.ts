import "@testing-library/jest-dom";

Object.defineProperty(window, "matchMedia", {
  configurable: true,
  value: () => ({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() }),
});
