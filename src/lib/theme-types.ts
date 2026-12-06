export type SceneryType =
  | 'aurora'
  | 'mountains'
  | 'ocean'
  | 'blossom'
  | 'starry'
  | 'cityrain'
  | 'sunset'
  | 'forest'
  | 'desert'
  | 'cafe'
  | 'retro'
  | 'lavender';

export type PaperBackground =
  | 'paper-cream'
  | 'paper-grid'
  | 'paper-kraft'
  | 'paper-lines'
  | 'paper-dots'
  | 'paper-dark'
  | 'clean-white';

export type FrameVariant = 'none' | 'polaroid' | 'filmstrip' | 'tape-top' | 'tape-corners' | 'rounded';

export interface CustomThemePalette {
  coverColor: string;
  accentColor: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  horizonColor: string;
  horizonSecondary: string;
  textColor: string;
  noteBgColor: string;
  tapeColor: string;
}

export interface CustomThemeStyle {
  themeName: string;
  themeDescription: string;
  sceneryType: SceneryType;
  atmosphere: string;
  isDarkScene: boolean;
  defaultPaper: PaperBackground;
  headingFont: 'Playfair Display' | 'Caveat' | 'Space Grotesk' | 'Anton';
  noteFont: 'Caveat' | 'Playfair Display' | 'Plus Jakarta Sans';
  frameStyle: FrameVariant;
  palette: CustomThemePalette;
  motifs: string[];
}

export interface GeneratedStarterPage {
  title: string;
  subtitle: string;
  quote: string;
  sceneryType: SceneryType;
  background: PaperBackground;
  layout: 'hero-polaroid' | 'twin-postcards' | 'editorial-quote' | 'filmstrip-story';
  suggestedStickers: string[];
  photoCategory: string;
}

export interface GeneratedAlbumThemeData {
  theme: CustomThemeStyle;
  starterPages: GeneratedStarterPage[];
}

export interface GeneratedPagePlan {
  title: string;
  subtitle: string;
  storyNote: string;
  customTheme: CustomThemeStyle;
  stickers: string[];
  photoCategory: string;
  layout: 'hero-polaroid' | 'twin-postcards' | 'editorial-quote' | 'filmstrip-story';
}
