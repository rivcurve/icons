# @rivcurve/react

[Rivcurve](https://github.com/rivcurve/icons) interface icons as React components on a shared 24 × 24 grid.

> **Alpha.** Icon names may still change before 1.0.

    npm install @rivcurve/react@0.2.0

```tsx
import { WalletIcon, WalletFilledIcon } from "@rivcurve/react";

<WalletIcon size={20} />
<WalletFilledIcon size={20} aria-label="Wallet" />
```

Version 0.2.0 includes **213 Refined** and **108 Filled** icons. Existing Refined exports are unchanged. A Filled counterpart uses its own `<Name>FilledIcon` export, not a `variant` prop. Each drawing has its own side-effect-free module. Deep imports also work: `@rivcurve/react/icons/wallet` and `@rivcurve/react/icons/wallet-filled`.

## Props

| Prop | Default | Notes |
| --- | --- | --- |
| `size` | `24` | Width and height. |
| `color` | `currentColor` | Stroke color for Refined, fill color for Filled. |
| `strokeWidth` | `2` | Refined only, in 24-unit grid space. |
| `title` | — | Accessible name. |

Other SVG props and `ref` pass through to the `<svg>` element. The Filled props type, `FilledIconProps`, omits `strokeWidth`.

## Accessibility

Icons are decorative by default and render with `aria-hidden="true"`. Give an icon `title`, `aria-label` or `aria-labelledby` when it carries meaning on its own. For an icon-only button, put the name on the button and keep the icon decorative:

```tsx
<button aria-label="Open wallet"><WalletFilledIcon /></button>
```

Requires React 18 or newer. Works in React Server Components.

## License

MIT
