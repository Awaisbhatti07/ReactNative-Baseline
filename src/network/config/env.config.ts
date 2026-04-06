export type Environment = 'DEV' | 'PRODUCTION';

export interface EnvironmentConfig {
  environment: Environment;
  baseURL: string;
  requestTimeout: number;
  limitedRequestTimeout: number;
  enableRequestLogging: boolean;
}

const ENV_CONFIGS: Record<Environment, EnvironmentConfig> = {
  DEV: {
    environment: 'DEV',
    baseURL: 'https://dummyjson.com',
    requestTimeout: 60000,
    limitedRequestTimeout: 15000,
    enableRequestLogging: true,
  },
  PRODUCTION: {
    environment: 'PRODUCTION',
    baseURL: 'https://dummyjson.com',
    requestTimeout: 60000,
    limitedRequestTimeout: 15000,
    enableRequestLogging: false,
  },
};

const CURRENT_ENV: Environment = 'DEV';

export const AppConfig: EnvironmentConfig = ENV_CONFIGS[CURRENT_ENV];
export default AppConfig;
