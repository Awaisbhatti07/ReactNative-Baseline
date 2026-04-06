/**
 * env.config.ts
 * Environment configuration — server URLs, timeouts, SSL pinning, and logging flags.
 *
 * To switch environments, change CURRENT_ENV at the bottom of this file.
 * For CI/CD pipelines: const CURRENT_ENV = (process.env.APP_ENV as Environment) ?? 'DEV';
 *
 * SSL pinning: provide at least two SPKI hashes (primary + backup) so a key
 * rotation doesn't lock existing users out. To generate a hash for a host:
 *   openssl s_client -connect host:443 | openssl x509 -pubkey -noout |
 *   openssl pkey -pubin -outform DER | openssl dgst -sha256 -binary | base64
 */

import { SERVICE_PATH } from '@/constants/constants';

export type Environment = 'DEV' | 'QA' | 'UAT' | 'PRODUCTION';

export interface EnvironmentConfig {
  environment:           Environment;
  baseURL:               string;
  servicePath:           string;
  signalRBaseURL:        string;
  /** Default timeout in ms applied to all requests. */
  requestTimeout:        number;
  /** Shorter timeout in ms for quick calls (timeoutPolicy: 'limited'). */
  limitedRequestTimeout: number;
  sslPinningEnabled:     boolean;
  /** Base64 SHA-256 SPKI hashes. Provide at least two (primary + backup). */
  sslPinningCerts:       string[];
  sessionEnabled:        boolean;
  /** Logs URL, body, and response to the Metro console. Always false in PRODUCTION. */
  enableRequestLogging:  boolean;
  /**
   * Default session context token sent before the server assigns one.
   * Treat as a secret — do NOT move to constants.ts or commit to public repos.
   */
  initialContext:        string;
  /** OAuth client ID for login requests. */
  clientId:              string;
  /** OAuth client secret for login requests. */
  clientSecret:          string;
}

const ENV_CONFIGS: Record<Environment, EnvironmentConfig> = {

  DEV: {
    environment:           'DEV',
    baseURL:               'https://ntademoapp01.netsoltech.com',
    servicePath:           SERVICE_PATH,
    signalRBaseURL:        'https://dev-signalr.yourserver.com',
    requestTimeout:        60000,
    limitedRequestTimeout: 15000,
    sslPinningEnabled:     false, // disabled in DEV to allow self-signed certs and tunnels
    sslPinningCerts:       [],
    sessionEnabled:        false,
    enableRequestLogging:  true,
    initialContext:        'dW1lcnw0NjE2MDB8NHwxfERBQVN8MHx8Mi8xMi8yMDIwIDY6NTQ6MjYgQU0=',
    clientId:              'terminator',
    clientSecret:          'HastaLaVista',
  },

  QA: {
    environment:           'QA',
    baseURL:               'https://qa.yourserver.com',
    servicePath:           SERVICE_PATH,
    signalRBaseURL:        'https://qa-signalr.yourserver.com',
    requestTimeout:        60000,
    limitedRequestTimeout: 15000,
    sslPinningEnabled:     true,
    sslPinningCerts:       ['REPLACE_WITH_QA_PRIMARY_SPKI_HASH=', 'REPLACE_WITH_QA_BACKUP_SPKI_HASH='],
    sessionEnabled:        true,
    enableRequestLogging:  true,
    initialContext:        'REPLACE_WITH_QA_INITIAL_CONTEXT',
    clientId:              'REPLACE_WITH_QA_CLIENT_ID',
    clientSecret:          'REPLACE_WITH_QA_CLIENT_SECRET',
  },

  UAT: {
    environment:           'UAT',
    baseURL:               'https://uat.yourserver.com',
    servicePath:           SERVICE_PATH,
    signalRBaseURL:        'https://uat-signalr.yourserver.com',
    requestTimeout:        60000,
    limitedRequestTimeout: 15000,
    sslPinningEnabled:     true,
    sslPinningCerts:       ['REPLACE_WITH_UAT_PRIMARY_SPKI_HASH=', 'REPLACE_WITH_UAT_BACKUP_SPKI_HASH='],
    sessionEnabled:        true,
    enableRequestLogging:  false,
    initialContext:        'REPLACE_WITH_UAT_INITIAL_CONTEXT',
    clientId:              'REPLACE_WITH_UAT_CLIENT_ID',
    clientSecret:          'REPLACE_WITH_UAT_CLIENT_SECRET',
  },

  PRODUCTION: {
    environment:           'PRODUCTION',
    baseURL:               'https://prod.yourserver.com',
    servicePath:           SERVICE_PATH,
    signalRBaseURL:        'https://signalr.yourserver.com',
    requestTimeout:        60000,
    limitedRequestTimeout: 15000,
    sslPinningEnabled:     true,
    sslPinningCerts:       ['REPLACE_WITH_PROD_PRIMARY_SPKI_HASH=', 'REPLACE_WITH_PROD_BACKUP_SPKI_HASH='],
    sessionEnabled:        true,
    enableRequestLogging:  false, // never log in production — requests may contain sensitive data
    initialContext:        'REPLACE_WITH_PROD_INITIAL_CONTEXT',
    clientId:              'REPLACE_WITH_PROD_CLIENT_ID',
    clientSecret:          'REPLACE_WITH_PROD_CLIENT_SECRET',
  },
};

const CURRENT_ENV: Environment = 'DEV';

export const AppConfig: EnvironmentConfig = ENV_CONFIGS[CURRENT_ENV];
export default AppConfig;
