import "@testing-library/jest-dom";

// Mock next/font/google to avoid CSS imports in tests
vi.mock("next/font/google", () => ({
  Space_Grotesk: () => ({ variable: "--font-display", style: { fontFamily: "Space Grotesk" } }),
  Inter: () => ({ variable: "--font-body", style: { fontFamily: "Inter" } }),
  JetBrains_Mono: () => ({ variable: "--font-mono", style: { fontFamily: "JetBrains Mono" } }),
}));

// Mock next-themes
vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: "light",
    setTheme: vi.fn(),
  }),
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
}));
