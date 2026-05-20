// ============================================================
// REFINED THEME.JS FOR FOCUS & CLARITY
// ============================================================

export const COLORS = {
  // BACKGROUNDS (Deeper, cleaner depth contrast)
  bg0: '#000000',
  bg1: '#040907', // Darker base canvas
  bg2: '#09120F', // Clearer card structure elevation
  bg3: '#0F1E19', // High contrast input recessing
  bg4: '#142B23',

  // BORDERS (Muted down to avoid boxy visual noise)
  border0: '#0F1E19',
  border1: '#162F26', // Subtle framing
  borderGlow: '#00A87725',

  // PRIMARY GREEN SYSTEM
  phthalo: '#00A877',
  phthaloLight: '#10D294',
  phthaloSoft: '#5EF2C2',
  phthaloDeep: '#02130D',
  phthaloDark: '#010906',
  phthaloDim: '#00A87715',
  phthaloGlow: '#00A87708',

  // ACCENTS & STATS
  emerald: '#10B981',
  emeraldDim: '#10B98115',
  rose: '#EF4444',
  roseDim: '#EF444415',
  amber: '#F59E0B',
  amberDim: '#F59E0B15',
  
  // CYAN SYSTEM (Reserved strictly for high-focus touchpoints)
  cyan: '#00E5FF', 
  cyanDim: '#00E5FF12',
  cyanGlow: '#00E5FF08',
  violet: '#7C3AED', // Smooth gradient paired offset

  // REFINED TYPOGRAPHY CONTRAST
  text0: '#FFFFFF', // Clear headers & selections
  text1: '#E2E8F0', // Highly readable primary content
  text2: '#8A9A95', // Clean, clear labels
  text3: '#52635E', // Muted placeholders and icons

  textInvert: '#000000',

  // NAVIGATION UI
  navActive: '#00E5FF',
  navInactive: '#52635E',
};

// ============================================================
// SYSTEM GRADIENTS
// ============================================================
export const GRADIENTS = {
  appBackground: ['#000000', '#040907'],
  primaryButton: ['#00E5FF', '#2563EB'], // Dynamic focus shift from Cyan to Tech Blue
  card: ['#09120F', '#0D1B16'],
  navbar: ['#040907', '#09120F'],
  glow: ['#040907', '#00A877'],
  darkGlass: ['#050907', '#0F1E19'],
};

export const FONTS = {
  family: { regular: 'Helvetica', medium: 'Helvetica', semi: 'Helvetica-Bold', bold: 'Helvetica-Bold', black: 'Arial' },
  xs: 11, sm: 13, base: 15, md: 17, lg: 20, xl: 24, xxl: 30, hero: 42,
};

export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };
export const RADIUS = { sm: 8, md: 12, lg: 18, xl: 24, full: 999 };

export const SHADOWS = {
  soft: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  glow: { shadowColor: '#00E5FF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 8 },
};

export const PRIORITY_COLORS = {
  Alarm: { color: COLORS.rose, dim: COLORS.roseDim },
  Notification: { color: COLORS.cyan, dim: COLORS.cyanDim },
  High: { color: COLORS.rose, dim: COLORS.roseDim },
  Medium: { color: COLORS.amber, dim: COLORS.amberDim },
  Low: { color: COLORS.emerald, dim: COLORS.emeraldDim },
};

export const DIFF_COLORS = {
  BEGINNER: { color: COLORS.emerald, dim: COLORS.emeraldDim },
  MEDIUM: { color: COLORS.amber, dim: COLORS.amberDim },
  HARD: { color: COLORS.rose, dim: COLORS.roseDim },
  EXPERT: { color: COLORS.cyan, dim: COLORS.cyanDim },
};

export const TEXT = {
  addTask: 'Create Reminder', save: 'Save Reminder', delete: 'Delete',
  header: 'My Tasks', empty: 'No reminders scheduled.',
  priority: 'Reminder Type', calendar: 'Schedule', docs: 'Journal', learn: 'Learning',
};