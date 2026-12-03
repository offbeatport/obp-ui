export { cn } from "./lib/cn";
export { useDebounced } from "./lib/use-debounced";
export { ClientOnly } from "./lib/client-only";
export { createDomClassPref, type DomClassPref } from "./lib/dom-class-pref";
export { consoleTabPref, type PrePaintClassPref, prePaintScript } from "./lib/prepaint";
export {
    contrastRatio,
    hexToHsv,
    hexToRgb,
    type Hsv,
    hsvToHex,
    hsvToRgb,
    luminance,
    readableOn,
    type Rgb,
    rgbToHex,
    rgbToHsv,
} from "./lib/color";
export {
    type BrandColors,
    brandPalette,
    type BrandSpec,
    DEFAULT_PALETTE_ID,
    makePalette,
    type NeutralSlots,
    type PaletteSpec,
    THEME_PALETTES,
    type ThemePalette,
    type ThemePaletteColors,
    themePaletteFor,
} from "./lib/palette";
export {
    applyPresetStyle,
    applyThemePreset,
    createThemePresets,
    CUSTOM_PRESET_ID,
    DEFAULT_PRESET_ID,
    DEFAULT_RADIUS_ID,
    DEFAULT_TYPE_ID,
    DEFAULT_SPACE_ID,
    getCustomTheme,
    getThemePreset,
    getThemePresetId,
    makePreset,
    initThemePreset,
    onThemePresetChange,
    RADIUS_STEPS,
    type RadiusStep,
    radiusStepFor,
    setCustomTheme,
    setThemePresetId,
    SPACE_STEPS,
    type SpaceStep,
    spaceStepFor,
    STATUS_KEYS,
    type StatusColors,
    type StatusKey,
    THEME_PRESETS,
    type ThemeStatus,
    type ThemePreset,
    type ThemePresetController,
    themePresetFor,
    themePresets,
    themePresetStyle,
    themePresetSwatch,
    TYPE_PAIRINGS,
    type TypePairing,
    typePairingFor,
} from "./lib/theme-preset";
export { foldText, type MatchRange, matchRanges, searchTerms } from "./lib/search-text";
export { configureStorage, type PrefStorage, prefStorage } from "./lib/storage";
export { TONE, TONE_VAR, type Tone, type ToneClasses } from "./lib/tone";
export {
    createTheme,
    DEFAULT_NAMESPACE,
    getTheme,
    getThemePref,
    initTheme,
    onThemeChange,
    setThemePref,
    type Theme,
    theme,
    type ThemeController,
    type ThemePref,
    themeKey,
    toggleTheme,
} from "./lib/theme";

export * from "./primitives";

export { Breadcrumbs, type Crumb } from "./nav/breadcrumbs";
export { Link } from "./nav/link";
export { PageContents, type PageContentsItem } from "./nav/page-contents";
export { SegmentedTabs, type SegTab } from "./nav/segmented-tabs";
export { TabNav, type TabNavItem } from "./nav/tab-nav";
export {
    type UILinkComponent,
    type UILinkProps,
    type UINav,
    type UIPaths,
    UIProvider,
    useIsActive,
    useNav,
} from "./nav/ui-provider";

export * from "./data-display";

export { ConfirmDialog } from "./confirm-dialog";
export { Markdown } from "./markdown";
export * from "./icons";
export * from "./provider-logos";
export * from "./software-logos";
export { ThemePicker, type ThemePickerProps } from "./theme-picker";
export { ThemeSwitch } from "./theme-switch";
export { ThemeToggle } from "./theme-toggle";
