/**
 * endpoints.ts
 *
 * All API endpoint path segments in one place.
 * This is the React Native equivalent of ObjC #define URL constants
 * e.g. #define LOGIN_URL_KEY @"Login/Login"
 *
 * These are path segments only — not full URLs.
 * The full URL is assembled by apiClient like this:
 *   baseURL + servicePath + endpoint
 *   e.g. https://server.com + /daas.API/api/ + login/login
 *
 * Usage:
 *   StoreManager.post(Endpoints.Auth.login, body);
 *
 * When adding a new feature module, add a new group here:
 *   Contracts: {
 *     getList: 'Contracts/GetList',
 *   }
 */

export const Endpoints = {

  Auth: {
    login:                      'login/login',
    readLanguage:               'Login/ReadLanguage',
    recoverPassword:            'Login/RecoverPassword',
    reSendSecurityCode:         'Login/reSendSecurityCode',
    readCurrentRegion:          'Login/ReadCurrentRegion',
    readAssociatedDealerWithUser: 'Login/ReadAssociatedDealerWithUser',
    changeBusinessPartnerId:    'Login/ChangeBusinessPartnerId',
    logout:                     'Login/Logout',
    getUserProfilePicture:      'Login/GetUserProfilePictureMAccount',
  },

  Contract: {
    getLPContractDetail: 'Contract/getLPContractDetail',
  }
} as const;

// TypeScript helper — ensures you can only pass valid endpoint strings to API methods.
export type EndpointPath =
  (typeof Endpoints)[keyof typeof Endpoints][keyof (typeof Endpoints)[keyof typeof Endpoints]];