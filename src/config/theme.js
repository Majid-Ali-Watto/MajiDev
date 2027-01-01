import { extendTheme } from "@chakra-ui/react";
import { getCachedDefaultTheme } from "./colorMode";

// One accent on neutral greys. `teal` keeps Chakra's name because every component uses it, but it is the site's blue:
// 500 on light, 300 on dark. The other scales stay Chakra's own, for states only (success, warning, error).
const colors = {
  gray: { 50: "#f7f8f9", 100: "#eef0f2", 200: "#dfe2e5", 300: "#c9cdd2", 400: "#9ba1a8", 500: "#6b7178", 600: "#4a4f55", 700: "#303439", 800: "#1b1d20", 900: "#121315" },
  teal: { 50: "#edf4fb", 100: "#d3e5f6", 200: "#8fc4f5", 300: "#71b7fb", 400: "#378fe9", 500: "#0a66c2", 600: "#0958a8", 700: "#084a8c", 800: "#07396b", 900: "#0a2c50" },
};

// Surfaces, told apart by shade instead of lines: a page is a `panel`, things on it are `card`s, things on a card `tile`s
const surfaces = {
  panel: { default: "#f1f3f6", _dark: "#25282c" },
  card: { default: "#ffffff", _dark: "#2f3338" },
  tile: { default: "#f1f3f6", _dark: "#3b4046" },
  tint: { default: "teal.50", _dark: "rgba(113, 183, 251, 0.14)" }, // the accent, for a notice or a quieter button
};

// The quieter button beside a solid one: a tint of the accent
const soft = {
  bg: "tint",
  color: "teal.600",
  _hover: { bg: "teal.100" },
  _dark: { color: "teal.300", _hover: { bg: "rgba(113, 183, 251, 0.24)" } },
};

// Form fields are filled, in the shade their surface doesn't have: a tile, or a card when right on a panel
const layerStyles = {
  panel: { bg: "panel", borderRadius: "2xl", "--field-bg": "var(--chakra-colors-card)", "--nested-bg": "transparent", "--nested-p": "0px" },
  card: { bg: "card", borderRadius: "xl", "--field-bg": "var(--chakra-colors-tile)", "--nested-bg": "var(--chakra-colors-tile)", "--nested-p": "1rem" },
};
const fieldBg = "var(--field-bg, var(--chakra-colors-tile))";
const filled = { bg: fieldBg, _hover: { bg: fieldBg }, _focusVisible: { bg: fieldBg, borderColor: "teal.400" } };
const filledInput = { defaultProps: { variant: "filled" }, variants: { filled: { field: filled } } };
const filledText = { defaultProps: { variant: "filled" }, variants: { filled } };

// The visitor's own system font (San Francisco, Segoe UI, Roboto…): nothing to download
const font = `-apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;

export default extendTheme({
  config: { initialColorMode: getCachedDefaultTheme(), useSystemColorMode: false },
  colors,
  semanticTokens: { colors: surfaces },
  layerStyles,
  components: {
    Button: { variants: { soft } },
    Input: filledInput,
    Select: filledInput,
    Textarea: filledText,
    PinInput: filledText,
    Menu: { baseStyle: { list: { borderWidth: 0, boxShadow: "lg" } } },
  },
  fonts: { heading: font, body: font },
});
