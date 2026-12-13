// Set before Jest spawns workers so date formatting is identical on every machine.
process.env.TZ = "UTC";

const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

/** @type {import('jest').Config} */
const config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  moduleNameMapper: {
    "^@tests/(.*)$": "<rootDir>/__tests__/$1",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  // All unit/component tests live in __tests__/, mirroring src/. Only *.test.* files are
  // suites, so helpers such as __tests__/fixtures.js aren't run as tests.
  testMatch: ["<rootDir>/__tests__/**/*.test.{js,jsx}"],
  collectCoverageFrom: ["src/**/*.{js,jsx}", "!src/app/layout.js"],
  coverageThreshold: {
    // Ratchet: keep just below actual coverage (100% when the suite landed). Never lower it.
    global: { lines: 95, statements: 95, functions: 95, branches: 90 },
  },
};

// next/jest picks the React Server Components layer from the test environment, so under
// jsdom it compiles server components such as src/app/page.js as client modules and rejects
// their `generateMetadata` export. Client/server boundaries don't apply in unit tests, so
// turn the RSC transform off.
module.exports = async () => {
  const resolved = await createJestConfig(config)();
  for (const value of Object.values(resolved.transform)) {
    if (Array.isArray(value) && value[0].includes("jest-transformer")) {
      value[1] = { ...value[1], hasServerComponents: false };
    }
  }
  return resolved;
};
