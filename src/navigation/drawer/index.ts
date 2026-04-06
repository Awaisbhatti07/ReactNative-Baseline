/**
 * drawer/index.ts
 * Barrel export for the drawer and header system.
 * Import from here rather than from individual files.
 *
 *   import { useHeaderConfig, useDrawer } from '@/navigation/drawer';
 */

export { DrawerProvider, useDrawer }           from './DrawerContext';
export { HeaderProvider, useHeaderConfig }     from './HeaderContext';
export type { HeaderOptions, HeaderRightIcon } from './HeaderContext';
export { default as AppShell }                 from './AppShell';
export { default as AppHeader }                from './AppHeader';
export { default as SideDrawer }               from './SideDrawer';
