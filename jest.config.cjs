// Jest configuration (.cjs because package.json has "type": "module")
module.exports = {
  // jsdom = a fake browser (document, window, localStorage) so React components can render in Node
  testEnvironment: "jsdom",

  // runs once before every test file: adds the jest-dom matchers like toBeInTheDocument()
  setupFilesAfterEnv: ["<rootDir>/src/test/setupTests.js"],

  testMatch: ["<rootDir>/src/**/*.test.{js,jsx}"],
  transform: { "^.+\\.(js|jsx)$": "babel-jest" },

  moduleNameMapper: {
    // config/env.js uses import.meta.env, which only exists in Vite. In tests we swap in a simple stand-in.
    "^.+/config/env\\.js$": "<rootDir>/src/test/envMock.js",
    // CSS files are not needed to test behaviour
    "\\.css$": "<rootDir>/src/test/styleMock.js",
  },

  clearMocks: true, // forget calls recorded by jest.fn() between tests

  collectCoverageFrom: [
    "src/**/*.{js,jsx}",
    "!src/main.jsx",
    "!src/test/**",
    "!src/__tests__/**",
  ],
};
