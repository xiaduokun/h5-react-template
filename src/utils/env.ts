export type RuntimeEnv = "dev" | "test" | "pre" | "prod" | string;

export function getRuntimeEnv(): RuntimeEnv {
  return __APP_ENV__;
}
