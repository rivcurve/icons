# @rivcurve/icons

[Rivcurve](https://github.com/rivcurve/icons) interface icons as plain SVG files. Each drawing sits on the same 24 × 24 grid and inherits currentColor. Refined uses a 2-unit rounded stroke; Filled uses a solid silhouette with cutouts.

> **Alpha.** Icon names may still change before 1.0.

    npm install @rivcurve/icons@0.2.0

```js
import walletUrl from "@rivcurve/icons/svg/refined/wallet.svg";
import walletFilledUrl from "@rivcurve/icons/svg/filled/wallet.svg";
```

Version 0.2.0 includes **213 Refined** SVGs in `svg/refined/<name>.svg` and **108 Filled** SVGs in `svg/filled/<name>.svg`. A Filled drawing has the same name as its Refined counterpart. Not every Refined icon has a Filled drawing yet.

`metadata.json` keeps the existing list of icons, categories and keywords. Its added `filled` list identifies the names that also have a Filled SVG.

When an icon sits next to text that already names the action, mark it decorative: `alt=""` on an `<img>` or `aria-hidden="true"` on inline SVG.

## License

MIT
