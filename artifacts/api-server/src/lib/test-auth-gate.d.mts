export interface TestAuthEnvironment {
  NODE_ENV?: string;
  TEST_AUTH_SECRET?: string;
}

export function testAuthEnabled(environment?: TestAuthEnvironment): boolean;
export function mountTestAuthRouter(
  app: { use: (...args: any[]) => unknown },
  environment: TestAuthEnvironment,
  loadRouter: () => Promise<unknown>,
): Promise<boolean>;
export function assertTestAuthGate(): Promise<void>;
