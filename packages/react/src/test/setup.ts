import "@testing-library/jest-dom/vitest";

Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
  writable: true,
  value: () => null,
});

Object.defineProperties(Element.prototype, {
  hasPointerCapture: {
    writable: true,
    value: () => false,
  },
  setPointerCapture: {
    writable: true,
    value: () => undefined,
  },
  releasePointerCapture: {
    writable: true,
    value: () => undefined,
  },
  scrollIntoView: {
    writable: true,
    value: () => undefined,
  },
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }),
});
