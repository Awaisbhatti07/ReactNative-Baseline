/**
 * src/index.ts
 *
 * Single barrel export for the entire project.
 * Import everything from here — never deep-import from individual files.
 *
 * Example:
 *   import { StoreManager, Endpoints, useGet, NavigationService } from '@/index';
 *   import type { ApiResponse, AuthScreenProps } from '@/index';
 */

// ─── Network layer ────────────────────────────────────────────────────────────

export { NetworkProvider }                    from '@/network/services/NetworkProvider';
export { default as apiClient }               from '@/network/services/apiClient';
export { StoreManager }                       from '@/network/services/storeManager';
export { queryClient }                        from '@/network/services/queryClient';
export { useGet, usePost, usePatch, useDelete, useMultipartPost } from '@/network/hooks/useApi';

export {
  useSessionStore,
  selectContext,
  selectAuthToken,
  selectBaseURL,
  selectIsLoggedIn,
  selectLogout,
  selectSetContext,
  selectSetAuthToken,
  selectSetBaseURL,
  selectSetLoggedIn,
} from '@/network/store/sessionStore';

export { networkEvents }        from '@/network/utils/networkEvents';
export { internetReachability } from '@/network/utils/reachability';

export {
  HEADER_CONTEXT,
  HEADER_AUTH_TOKEN,
  DATA_MODE,
} from '@/constants/constants';

export {
  EVENT_NO_INTERNET,
  EVENT_LOGOUT,
  EVENT_SESSION_EXPIRED,
} from '@/constants/events';

export { Endpoints }          from '@/constants/endpoints';
export type { EndpointPath }  from '@/constants/endpoints';

export {
  StatusCode,
  SessionErrorCode,
  buildNetworkError,
  buildSSLError,
  buildNoInternetError,
  buildSessionExpiredError,
} from '@/constants/errorCodes';

export type {
  NetworkError,
  NetworkErrorType,
  StatusCodeType,
  SessionErrorCodeType,
} from '@/constants/errorCodes';

export type {
  ApiResponse,
  ApiEnvelope,
  RequestOptions,
  MultipartRequestOptions,
  FileAttachment,
  QueryParam,
  TimeoutPolicy,
  SessionState,
  SessionActions,
  DataMode,
  StoreManagerOptions,
} from '@/network/types/network.types';

export { AppConfig }                              from '@/network/config/env.config';
export type { Environment, EnvironmentConfig }    from '@/network/config/env.config';

// ─── Config ───────────────────────────────────────────────────────────────────

export { applyStatusBar, STATUS_BAR_CONFIG, ANDROID_NAV_BAR } from '@/config/statusBar.config';
export type { StatusBarConfig }                               from '@/config/statusBar.config';

// ─── Navigation ───────────────────────────────────────────────────────────────

export { default as RootNavigator }                         from '@/navigation/RootNavigator';
export { default as AuthNavigator }                         from '@/navigation/AuthNavigator';
export { default as AppNavigator }                          from '@/navigation/AppNavigator';
export { default as MainTabNavigator }                      from '@/navigation/MainTabNavigator';
export { HomeTabStack, ProfileTabStack, SettingsTabStack }  from '@/navigation/TabStacks';
export { NavigationService, navigationRef }                 from '@/navigation/NavigationService';

// ── ParamLists ────────────────────────────────────────────────────────────────
export type {
  RootStackParamList,
  AuthStackParamList,
  AppStackParamList,
  TabParamList,
  HomeStackParamList,
  ProfileStackParamList,
  SettingsStackParamList,
} from '@/navigation/types';

// ── Typed screen props ────────────────────────────────────────────────────────
export type {
  RootScreenProps,
  AuthScreenProps,
  AppScreenProps,
  TabScreenProps,
  HomeStackScreenProps,
  ProfileStackScreenProps,
  SettingsStackScreenProps,
} from '@/navigation/types';

// ── Typed useNavigation hooks ─────────────────────────────────────────────────
export {
  useRootNavigation,
  useAuthNavigation,
  useAppNavigation,
  useTabNavigation,
  useHomeNavigation,
  useProfileNavigation,
  useSettingsNavigation,
} from '@/navigation/types';

// ─── Domain layer ─────────────────────────────────────────────────────────────

export type { User, UserContract }             from '@/domain/entities/auth.entity';
export type { ContractDetail, Asset }          from '@/domain/entities/contract.entity';
export type { IAuthRepository }                from '@/domain/repositories/auth.repository';
export type { IContractRepository }            from '@/domain/repositories/contract.repository';

// ─── Data layer ───────────────────────────────────────────────────────────────

export { authRepository, contractRepository }  from '@/data/index';

// ─── Shared components ────────────────────────────────────────────────────────

export { DataRow }                             from '@/components/common/DataRow/DataRow';
export { Card }                                from '@/components/common/Card/Card';
export { LoadingButton }                       from '@/components/common/LoadingButton/LoadingButton';
export { ErrorAlert, useErrorAlert }           from '@/components/common/ErrorAlert/ErrorAlert';
export { useErrorPopup }                       from '@/components/common/CustomAlertPopup/useErrorPopup';
export { formatCurrency }                      from '@/components/common/formatters';
export { ScreenContainer }                     from '@/components/common/ScreenContainer/ScreenContainer';

// ── New shared components ─────────────────────────────────────────────────────

export { Avatar }                              from '@/components/common/Avatar/Avatar';
export type { AvatarProps }                    from '@/components/common/Avatar/Avatar';
export { Badge }                               from '@/components/common/Badge/Badge';
export type { BadgeProps }                     from '@/components/common/Badge/Badge';
export { Checkbox }                            from '@/components/common/Checkbox/Checkbox';
export type { CheckboxProps }                  from '@/components/common/Checkbox/Checkbox';
export { RadioButton }                         from '@/components/common/RadioButton/RadioButton';
export type { RadioButtonProps }               from '@/components/common/RadioButton/RadioButton';
export { Switch }                              from '@/components/common/Switch/Switch';
export type { SwitchProps }                    from '@/components/common/Switch/Switch';
export { EmptyState }                          from '@/components/common/EmptyView/EmptyState';
export type { EmptyStateProps }                from '@/components/common/EmptyView/EmptyState';
export { BottomSheet }                         from '@/components/common/BottomSheet/BottomSheet';
export type { BottomSheetProps }               from '@/components/common/BottomSheet/BottomSheet';
export { ListItem }                            from '@/components/common/ListItem/ListItem';
export type { ListItemProps }                  from '@/components/common/ListItem/ListItem';
export { Chip }                                from '@/components/common/Chip/Chip';
export type { ChipProps }                      from '@/components/common/Chip/Chip';
export { ProgressBar }                         from '@/components/common/ProgressBar/ProgressBar';
export type { ProgressBarProps }               from '@/components/common/ProgressBar/ProgressBar';
export { SearchBar }                           from '@/components/common/SearchBar/SearchBar';
export type { SearchBarProps }                 from '@/components/common/SearchBar/SearchBar';
export { Accordion }                           from '@/components/common/Accordion/Accordion';
export type { AccordionProps }                 from '@/components/common/Accordion/Accordion';