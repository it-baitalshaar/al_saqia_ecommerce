import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { RenderOptions, RenderResult } from "@testing-library/react";

interface IRenderWithProvidersResult extends RenderResult {
  user: ReturnType<typeof userEvent.setup>;
}

export function renderWithProviders(
  ui: React.ReactElement,
  options?: RenderOptions,
): IRenderWithProvidersResult {
  return {
    user: userEvent.setup(),
    ...render(ui, { ...options }),
  };
}

/**
 * Create a mock Next.js Request object for API route testing.
 */
export function createMockRequest(
  url: string,
  options?: RequestInit,
): Request {
  return new Request(new URL(url, "http://localhost:3000"), options);
}
