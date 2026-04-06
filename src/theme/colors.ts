// colors.ts

export type Colors = {
  // Brand
  primary:      string;
  primaryDark:  string;
  primaryLight: string;

  // Backgrounds
  bgBase:      string;
  bgCard:      string;
  bgInput:     string;
  bgNormal:    string;
  bgHighlight: string;

  // Text
  textPrimary:     string;
  textSecondary:   string;
  textPlaceholder: string;
  textDisabled:    string;
  textOnPrimary:   string;

  // Segment Control
  segmentActiveText:   string;
  segmentInactiveText: string;

  // Borders
  border:      string;
  borderFocus: string;

  // Status
  success: string;
  warning: string;
  error:   string;
  info:    string;

  // Icons
  icon:       string;
  iconSubtle: string;

  // Overlay
  overlay: string;

  // Dropdown
  dropdownBorder:       string;
  dropdownSelectedBg:   string;
  dropdownSelectedText: string;
  dropdownSearchBg:     string;
  dropdownSearchBorder: string;
  dropdownDivider:      string;
  dropdownCheckboxBg:   string;

  // Divider
  divider:     string;
  dividerText: string;

  // TextField
  inputBorder:         string;
  inputBorderFocus:    string;
  inputBorderError:    string;
  inputBorderDisabled: string;
  inputBgDisabled:     string;
  inputLabelDefault:   string;
  inputLabelFocus:     string;
  inputLabelError:     string;
  inputSupportingText: string;
  inputErrorText:      string;

  // Shimmer
  shimmerBase:      string;
  shimmerHighlight: string;

  // ── Banner surfaces ───────────────────────────────────────────────────────
  bannerSuccessBg:     string;
  bannerSuccessBorder: string;
  bannerInfoBg:        string;
  bannerInfoBorder:    string;
  bannerWarningBg:     string;
  bannerWarningBorder: string;
  bannerErrorBg:       string;
  bannerErrorBorder:   string;
};

export const dark: Colors = {
  primary:      '#10B981',
  primaryDark:  '#059669',
  primaryLight: '#34D399',

  bgBase:      '#0F172A',
  bgCard:      '#1E293B',
  bgInput:     '#1E293B',
  bgNormal:    '#334155',
  bgHighlight: 'rgba(16, 185, 129, 0.12)',

  textPrimary:     '#F8FAFC',
  textSecondary:   '#94A3B8',
  textPlaceholder: '#64748B',
  textDisabled:    '#475569',
  textOnPrimary:   '#FFFFFF',

  segmentActiveText:   '#FFFFFF',
  segmentInactiveText: '#94A3B8',

  border:      'rgba(255,255,255,0.10)',
  borderFocus: '#10B981',

  success: '#10B981',
  warning: '#F59E0B',
  error:   '#EF4444',
  info:    '#3B82F6',

  icon:       '#94A3B8',
  iconSubtle: '#64748B',

  overlay: 'rgba(0,0,0,0.75)',

  dropdownBorder:       'rgba(255,255,255,0.10)',
  dropdownSelectedBg:   'rgba(16, 185, 129, 0.15)',
  dropdownSelectedText: '#34D399',
  dropdownSearchBg:     '#0F172A',
  dropdownSearchBorder: 'rgba(255,255,255,0.08)',
  dropdownDivider:      'rgba(255,255,255,0.06)',
  dropdownCheckboxBg:   '#1E293B',

  divider:     'rgba(255,255,255,0.10)',
  dividerText: '#64748B',

  inputBorder:         'rgba(255,255,255,0.15)',
  inputBorderFocus:    '#10B981',
  inputBorderError:    '#EF4444',
  inputBorderDisabled: 'rgba(255,255,255,0.06)',
  inputBgDisabled:     '#0F172A',
  inputLabelDefault:   '#64748B',
  inputLabelFocus:     '#10B981',
  inputLabelError:     '#EF4444',
  inputSupportingText: '#64748B',
  inputErrorText:      '#EF4444',

  shimmerBase:      '#1E293B',
  shimmerHighlight: '#334155',

  // Banner — richer tints on dark backgrounds
  bannerSuccessBg:     '#0D2E22',   // deep green tint
  bannerSuccessBorder: '#1A5C3A',
  bannerInfoBg:        '#0D1B3E',   // deep blue tint
  bannerInfoBorder:    '#1A3A7A',
  bannerWarningBg:     '#2E1F05',   // deep amber tint
  bannerWarningBorder: '#5C3D0A',
  bannerErrorBg:       '#2E0D0D',   // deep red tint
  bannerErrorBorder:   '#5C1A1A',
};

export const light: Colors = {
  primary:      '#10B981',
  primaryDark:  '#059669',
  primaryLight: '#34D399',

  bgBase:      '#F8FAFC',
  bgCard:      '#FFFFFF',
  bgInput:     '#FFFFFF',
  bgNormal:    '#E5E7EB',
  bgHighlight: 'rgba(16, 185, 129, 0.08)',

  textPrimary:     '#0F172A',
  textSecondary:   '#475569',
  textPlaceholder: '#94A3B8',
  textDisabled:    '#CBD5E1',
  textOnPrimary:   '#FFFFFF',

  segmentActiveText:   '#FFFFFF',
  segmentInactiveText: '#6B7280',

  border:      'rgba(0,0,0,0.10)',
  borderFocus: '#10B981',

  success: '#059669',
  warning: '#D97706',
  error:   '#DC2626',
  info:    '#2563EB',

  icon:       '#64748B',
  iconSubtle: '#94A3B8',

  overlay: 'rgba(15,23,42,0.50)',

  dropdownBorder:       'rgba(0,0,0,0.10)',
  dropdownSelectedBg:   'rgba(16, 185, 129, 0.08)',
  dropdownSelectedText: '#059669',
  dropdownSearchBg:     '#F8FAFC',
  dropdownSearchBorder: 'rgba(0,0,0,0.06)',
  dropdownDivider:      'rgba(0,0,0,0.05)',
  dropdownCheckboxBg:   '#FFFFFF',

  divider:     'rgba(0,0,0,0.10)',
  dividerText: '#94A3B8',

  inputBorder:         'rgba(0,0,0,0.20)',
  inputBorderFocus:    '#10B981',
  inputBorderError:    '#DC2626',
  inputBorderDisabled: '#E5E7EB',
  inputBgDisabled:     '#F8FAFC',
  inputLabelDefault:   '#6B7280',
  inputLabelFocus:     '#10B981',
  inputLabelError:     '#DC2626',
  inputSupportingText: '#6B7280',
  inputErrorText:      '#DC2626',

  shimmerBase:      '#E2E8F0',
  shimmerHighlight: '#F8FAFC',

  // Banner — solid soft pastels matching the design image exactly
  bannerSuccessBg:     '#E8F8F2',   // soft mint — same as design
  bannerSuccessBorder: '#A8DFC7',
  bannerInfoBg:        '#EAF0FD',   // soft periwinkle — same as design
  bannerInfoBorder:    '#AABFF0',
  bannerWarningBg:     '#FEF9E7',   // soft warm yellow — same as design
  bannerWarningBorder: '#F0D98A',
  bannerErrorBg:       '#FDECEC',   // soft rose — same as design
  bannerErrorBorder:   '#F0AAAA',
};