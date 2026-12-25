import { Platform, StyleSheet } from 'react-native';

// ACME design system tokens (Graphite, Blue, Signal Red), by role. Every colour has one job:
// ink acts, blue interacts and marks the one chart takeaway, red deletes and signs the brand.
// The system is light only.
export const colors = {
  canvas: '#FFFFFF',
  surface: '#F8F9FA',
  surfaceHover: '#F1F3F5',
  border: '#E2E5E9',
  borderControl: '#C8CDD3',
  borderStrong: '#838A94',
  text: '#15181D',
  textMuted: '#525961',
  textSubtle: '#676E78',
  primary: '#15181D',
  primaryHover: '#3C424A',
  primaryActive: '#272C32',
  onPrimary: '#FFFFFF',
  mark: '#C91C15',
  danger: '#C91C15',
  dangerHover: '#A91515',
  selected: '#1F57C9',
  selectedSoft: '#EEF4FF',
  infoSoft: '#EEF4FF',
  infoText: '#163A85',
  infoBorder: '#BCD0FB',
  data: '#838A94',
  dataHighlight: '#1F57C9',
  scrim: 'rgba(11, 13, 16, 0.45)',
};
const c = colors;

const shadowSm = '0px 1px 2px rgba(16, 24, 40, 0.05)';
const shadowLg = '0px 16px 40px -8px rgba(16, 24, 40, 0.18)';
const radius = { sm: 4, md: 6, lg: 10, xl: 12, full: 999 };

// Window classes: compact is a phone (tab bar, lists, bottom sheets); from medium up the
// app bar carries the destinations and collections are tables.
export const MEDIUM = 640;
export const EXPANDED = 1024;

const familyByWeight = { 400: 'Inter_400Regular', 500: 'Inter_500Medium', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold' };
// Inter has no Arabic, Devanagari, Bengali, Chinese or Japanese; on the web, name what those fall back to.
const fallback = Platform.OS === 'web' ? ', "Helvetica Neue", "Segoe UI", system-ui, sans-serif' : '';

export const makeStyles = ({ rtl, letterSpacing, wide, expanded, touch, fonts }) => {
  // Each weight of a loaded font is its own family; before it loads, use the system face.
  const f = w => (fonts ? { fontFamily: familyByWeight[w] + fallback } : { fontWeight: String(w) });
  // Tracking tokens are in em.
  const track = (size, em) => (letterSpacing ? { letterSpacing: size * em } : null);
  // On the web each text takes its direction from its own content, so a number or a Latin name
  // would sit on the wrong side of an RTL page. Native aligns by the layout direction.
  const align = rtl && Platform.OS === 'web' ? { textAlign: 'right' } : null;
  const type = (size, line, weight, color = c.text) => ({
    color,
    ...align,
    fontSize: size,
    lineHeight: line,
    ...f(weight),
    ...(size >= 24 ? track(size, -0.02) : size >= 16 && weight >= 600 ? track(size, -0.011) : null),
  });
  const num = { fontVariant: ['tabular-nums'] };
  const gutter = expanded ? 32 : wide ? 24 : 16;
  // Touch raises controls so that nothing tappable is under 44px, and inputs to 16px text.
  const control = touch ? 48 : 40;
  const controlSm = touch ? 44 : 32;
  const direction = rtl ? 'rtl' : 'ltr';

  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.canvas, direction },
    ltr: { direction: 'ltr' },
    scroll: { flex: 1 },
    container: {
      width: '100%',
      maxWidth: 1200,
      alignSelf: 'center',
      paddingHorizontal: gutter,
      paddingVertical: wide ? 32 : 20,
    },
    page: { gap: wide ? 32 : 24 },

    // App bar and tab bar
    topbar: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      gap: wide ? 24 : 8,
      paddingHorizontal: gutter,
      backgroundColor: c.canvas,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    topbarNav: { flexDirection: 'row', gap: 4, flexShrink: 0 },
    topbarLink: { minHeight: touch ? 44 : 29, justifyContent: 'center', paddingHorizontal: 12, borderRadius: radius.md },
    topbarLinkHover: { backgroundColor: c.surface },
    topbarLinkCurrent: { backgroundColor: c.surfaceHover },
    topbarLinkText: type(14, 21, 500, c.textMuted),
    topbarLinkTextCurrent: { color: c.text },
    // The name and links keep their width; the language menu gives way on small screens.
    topbarActions: { flexGrow: 1, flexShrink: 1, minWidth: 0, flexDirection: 'row', justifyContent: 'flex-end' },
    // The brand mark reads left to right in every language.
    wordmark: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: 8, direction: 'ltr' },
    wordmarkMark: { width: 26, height: 26, borderRadius: 8, backgroundColor: c.mark, alignItems: 'center', justifyContent: 'center' },
    wordmarkLetter: { color: c.onPrimary, fontSize: 16, lineHeight: 24, ...f(700) },
    wordmarkText: { color: c.text, fontSize: 16, lineHeight: 24, ...f(700) },
    tabbar: { flexDirection: 'row', backgroundColor: c.canvas, borderTopWidth: 1, borderTopColor: c.border },
    tabbarItem: { flex: 1, minWidth: 0, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 4, borderTopWidth: 2, borderTopColor: 'transparent' },
    tabbarItemCurrent: { borderTopColor: c.text },
    tabbarText: type(12, 16, 500, c.textMuted),
    tabbarTextCurrent: { color: c.text },
    footerAction: { paddingHorizontal: gutter, paddingVertical: 12, backgroundColor: c.canvas, borderTopWidth: 1, borderTopColor: c.border },

    // Page header and sections
    pageHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
    pageTitle: type(30, 36, 600),
    pageDate: { ...type(14, 21, 400, c.textMuted), marginTop: 4 },
    section: { gap: 16 },
    sectionTitle: type(20, 24, 600),
    sectionHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 },
    caption: type(12, 18, 400, c.textMuted),
    body: type(14, 21, 400, c.textMuted),

    // Cards
    card: { backgroundColor: c.canvas, borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, boxShadow: shadowSm, padding: 20 },
    cardRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 },
    cardMetric: { flexGrow: 1, flexBasis: 180, minWidth: 0 },
    cardHalf: { flexGrow: 1, flexShrink: 1, flexBasis: 440, minWidth: 0 },
    cardTitle: type(16, 22, 600),
    cardHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20 },
    metric: { ...(wide && !expanded ? type(24, 30, 600) : type(30, 36, 600)), marginTop: 4, ...num },
    metricLarge: { ...type(wide ? 48 : 36, wide ? 58 : 43, 600), marginTop: 4, ...num },
    projection: wide ? { flexDirection: 'row', gap: 48 } : { gap: 8 },
    projectionMain: wide ? { flex: 1, minWidth: 0, justifyContent: 'center', gap: 16 } : { gap: 16 },
    projectionStats: wide ? { flex: 1, minWidth: 0 } : {},
    statRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.border },
    statRowLast: { borderBottomWidth: 0, paddingBottom: 0 },
    statLabel: { ...type(14, 21, 400, c.textMuted), flexShrink: 1 },
    statValue: { ...type(14, 21, 500), ...num },

    // Charts: grey carries the data, blue marks the one takeaway
    breakdown: { gap: 20 },
    breakdownItem: { gap: 8 },
    breakdownRow: { flexDirection: 'row', gap: 12 },
    breakdownName: { ...type(14, 21, 500), flex: 1 },
    breakdownPct: { ...type(14, 21, 400, c.textMuted), ...num },
    // Aligns amounts to the trailing edge in both LTR and RTL.
    breakdownAmountBox: { minWidth: 80, alignItems: 'flex-end' },
    breakdownAmount: { ...type(14, 21, 400), ...num },
    meter: { height: 8, borderRadius: radius.sm, backgroundColor: c.surfaceHover },
    meterFill: { height: 8, borderRadius: radius.sm, backgroundColor: c.data },
    dataHighlight: { backgroundColor: c.dataHighlight },
    barChart: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, borderBottomWidth: 1, borderBottomColor: c.borderStrong },
    barCol: { flex: 1, minWidth: 0, alignItems: 'center' },
    barValue: { ...type(12, 18, 400), marginBottom: 4, ...num },
    barValueHighlight: f(600),
    // The one highlighted label may be wider than its column.
    barValueLone: { width: 88, maxWidth: 88, textAlign: 'center' },
    bar: { width: '68%', backgroundColor: c.data },
    barTop: { borderTopLeftRadius: radius.sm, borderTopRightRadius: radius.sm },
    barProjected: { width: '68%', borderWidth: 1, borderBottomWidth: 0, borderColor: c.borderStrong, backgroundColor: c.surface },
    barProjectedHighlight: { borderColor: c.selected, backgroundColor: c.selectedSoft },
    barStub: { width: '68%', height: 2, backgroundColor: c.border },
    barLabels: { flexDirection: 'row', gap: 8, marginTop: 8 },
    barLabel: { ...type(12, 18, 400, c.textMuted), flex: 1, minWidth: 0, textAlign: 'center' },
    barLabelCurrent: { color: c.text, ...f(600) },
    legend: { flexDirection: 'row', gap: 16 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    legendSwatch: { width: 12, height: 12, borderRadius: 2, backgroundColor: c.data },
    legendSwatchProjected: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.borderStrong },
    progress: { flexDirection: 'row', height: 12, borderRadius: radius.sm, borderWidth: 1, borderColor: c.selected, backgroundColor: c.selectedSoft, overflow: 'hidden' },
    progressSpent: { backgroundColor: c.dataHighlight },

    // Table
    tableHead: { flexDirection: 'row', backgroundColor: c.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.border },
    tableHeadCell: { paddingHorizontal: 12, paddingVertical: 8, minWidth: 0 },
    tableHeadText: type(12, 18, 500, c.textMuted),
    tableRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: c.border },
    tableRowHover: { backgroundColor: c.surface },
    tableCell: { paddingHorizontal: 12, paddingVertical: 12, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8 },
    tableNum: { justifyContent: 'flex-end', alignItems: 'flex-end' },
    cellText: { ...type(14, 21, 400), flexShrink: 1 },
    cellStrong: { ...type(14, 21, 500), flexShrink: 1 },
    cellMuted: { color: c.textMuted },
    cellNum: { ...type(14, 21, 400), ...num },
    cellTotal: { ...type(14, 21, 600), ...num },

    // List
    list: { borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, backgroundColor: c.canvas, boxShadow: shadowSm, overflow: 'hidden' },
    listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 8, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: c.border },
    listRowLast: { borderBottomWidth: 0 },
    // Rows that carry on below a list, drawn as part of the same card.
    listOpen: { borderBottomWidth: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
    listRowMore: { borderLeftWidth: 1, borderRightWidth: 1, borderLeftColor: c.border, borderRightColor: c.border, backgroundColor: c.canvas },
    listRowEnd: { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
    listBody: { flex: 1, minWidth: 0 },
    listTitle: type(16, 24, 500),
    listMeta: type(14, 21, 400, c.textMuted),
    listValue: { ...type(16, 24, 400), ...num },

    badge: { alignSelf: 'center', borderWidth: 1, borderColor: c.border, borderRadius: radius.sm, backgroundColor: c.surfaceHover, paddingHorizontal: 8, paddingVertical: 1, flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0 },
    badgeInfo: { backgroundColor: c.infoSoft, borderColor: c.infoBorder },
    badgeText: type(12, 18, 500, c.textMuted),
    badgeTextInfo: { color: c.infoText },

    empty: { alignItems: 'center', gap: 12, paddingVertical: 48, paddingHorizontal: 16, borderWidth: 1, borderColor: c.border, borderRadius: radius.lg },
    emptyTitle: { ...type(16, 22, 600), textAlign: 'center' },
    emptyText: { ...type(14, 21, 400, c.textMuted), textAlign: 'center' },

    // Category tabs
    tabs: { flexDirection: 'row', gap: 16, flexGrow: 1, borderBottomWidth: 1, borderBottomColor: c.border },
    tab: { minHeight: touch ? 44 : 37, minWidth: touch ? 44 : 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, borderBottomWidth: 2, borderBottomColor: 'transparent', marginBottom: -1 },
    tabSelected: { borderBottomColor: c.text },
    tabText: type(14, 21, 500, c.textMuted),
    tabTextSelected: { color: c.text },
    tabCount: { borderRadius: radius.full, backgroundColor: c.surfaceHover, paddingHorizontal: 6 },
    tabCountText: { ...type(12, 18, 500, c.textMuted), ...num },

    // Buttons
    btn: { minHeight: control, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16, borderWidth: 1, borderColor: 'transparent', borderRadius: radius.md },
    btnSm: { minHeight: controlSm, paddingHorizontal: 12 },
    btnLg: { minHeight: 48, paddingHorizontal: 20 },
    btnBlock: { width: '100%' },
    btnStart: { alignSelf: 'flex-start' },
    btnPrimary: { backgroundColor: c.primary, boxShadow: shadowSm },
    btnPrimaryHover: { backgroundColor: c.primaryHover },
    btnPrimaryPressed: { backgroundColor: c.primaryActive },
    btnSecondary: { backgroundColor: c.canvas, borderColor: c.borderControl, boxShadow: shadowSm },
    btnSecondaryHover: { backgroundColor: c.surface, borderColor: c.borderStrong },
    btnSecondaryPressed: { backgroundColor: c.surfaceHover },
    btnGhost: {},
    btnGhostHover: { backgroundColor: c.surfaceHover },
    btnGhostPressed: { backgroundColor: c.surfaceHover },
    btnDanger: { backgroundColor: c.danger, boxShadow: shadowSm },
    btnDangerHover: { backgroundColor: c.dangerHover },
    btnDangerPressed: { backgroundColor: c.dangerHover },
    btnDisabled: { backgroundColor: c.surface, borderColor: c.border, boxShadow: 'none' },
    btnText: { ...type(14, 20, 500), ...track(14, -0.011) },
    btnTextSm: { fontSize: 12, lineHeight: 18 },
    btnTextLg: { fontSize: 16, lineHeight: 24 },
    btnTextOn: { color: c.onPrimary },
    btnTextGhost: { color: c.textMuted },
    btnTextDisabled: { color: c.textSubtle },

    // Forms
    field: { gap: 8, minWidth: 0 },
    fieldRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
    fieldHalf: { flexGrow: 1, flexShrink: 1, flexBasis: 160 },
    label: type(14, 21, 500),
    input: {
      ...type(touch ? 16 : 14, touch ? 24 : 21, 400),
      letterSpacing: 0,
      boxSizing: 'border-box',
      width: '100%',
      minWidth: 0,
      minHeight: control,
      paddingHorizontal: 12,
      paddingVertical: 0,
      borderWidth: 1,
      borderStyle: 'solid',
      borderColor: c.borderStrong,
      borderRadius: radius.md,
      backgroundColor: c.canvas,
      boxShadow: shadowSm,
    },
    inputAuto: { width: 'auto', flexShrink: 1 },
    selectButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    help: type(12, 18, 400, c.textMuted),
    options: { borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, overflow: 'hidden' },
    option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: c.border },
    optionSelected: { backgroundColor: c.selectedSoft },
    optionText: type(16, 24, 400),
    dateFilter: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
    dateFilterField: { width: 160 },

    // Sheets: from the bottom edge on phones, centred from medium up.
    // Modals render in their own native root, so direction must be set again here.
    scrim: { flex: 1, backgroundColor: c.scrim, direction, justifyContent: wide ? 'center' : 'flex-end', alignItems: 'center', padding: wide ? 20 : 0 },
    sheet: {
      width: '100%',
      maxWidth: wide ? 448 : undefined,
      maxHeight: '90%',
      backgroundColor: c.canvas,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.xl,
      boxShadow: shadowLg,
      overflow: 'hidden',
      ...(wide ? null : { borderBottomWidth: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }),
    },
    sheetHandle: { width: 36, height: 4, borderRadius: radius.full, backgroundColor: c.borderControl, alignSelf: 'center', marginTop: 8 },
    sheetTitle: { ...type(18, 22, 600), paddingHorizontal: wide ? 24 : 16, paddingTop: wide ? 20 : 12 },
    sheetScroll: { flexShrink: 1 },
    sheetBody: { paddingHorizontal: wide ? 24 : 16, paddingTop: 16, paddingBottom: wide ? 20 : 16, gap: 16 },
    sheetFooter: {
      // Safe action first, primary or danger last; phones draw the last one on top.
      flexDirection: wide ? 'row' : 'column-reverse',
      justifyContent: wide ? 'flex-end' : undefined,
      gap: 8,
      padding: 16,
      paddingHorizontal: wide ? 24 : 16,
      borderTopWidth: 1,
      borderTopColor: c.border,
      backgroundColor: c.surface,
    },
    sheetActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  });
};
