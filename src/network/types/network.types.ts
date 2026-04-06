export type TimeoutPolicy = 'standard' | 'limited';

export interface QueryParam {
  name: string;
  value: string;
}

export interface RequestOptions {
  timeoutPolicy?: TimeoutPolicy;
  queryParams?: QueryParam[];
  signal?: AbortSignal;
}

export interface FileAttachment {
  fieldName: string;
  uri: string;
  fileName: string;
  mimeType: string;
  base64?: string;
}

export interface MultipartRequestOptions extends RequestOptions {
  fields: Record<string, string | number | boolean>;
  files: FileAttachment[];
}

export interface ApiResponse<T = unknown> {
  data: T;
  httpStatus: number;
  headers: Record<string, string>;
}

export interface SessionState {
  accessToken: string | null;
  refreshToken: string | null;
  userId: number | null;
  isLoggedIn: boolean;
  isHydrated: boolean;
}

export interface SessionActions {
  setAccessToken: (token: string) => void;
  setRefreshToken: (token: string) => void;
  setUserId: (id: number) => void;
  setLoggedIn: (loggedIn: boolean) => void;
  logout: () => void;
  hydrate: () => Promise<void>;
}

export type DataMode = 'remote' | 'local';
