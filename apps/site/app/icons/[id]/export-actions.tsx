"use client";

import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/arc/button/button";
import { CodeBlock } from "@/components/arc/code-block/code-block";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Icon } from "@/components/icon";
import { iconSvg, type IconRecord, type IconSize, type IconVariant } from "@/lib/catalog";
import { isPublishedReactIcon, publishedIconVersion, publishedReactExample } from "@/lib/published-icons.mjs";

const formats = [
  { value: "svg", label: "SVG" },
  { value: "react", label: "React" },
];

type ExportProps = { icon: IconRecord; variant: IconVariant; size: IconSize };

export function ExportActions({ icon, variant, size }: ExportProps) {
  const [format, setFormat] = useState("svg");
  const filled = variant === "filled";
  const example = publishedReactExample(icon.name, variant, size);
  const react = example !== undefined && format === "react";
  const svg = iconSvg(icon, size, variant);
  const file = `${icon.name}.svg`;

  return (
    <section className="export-actions" aria-labelledby="export-label">
      <div className="detail-chapter">
        <h2 className="detail-label" id="export-label" aria-label="Export icon">02 <span>Export</span></h2>
        <span className="detail-dimensions">{size} px</span>
      </div>
      <CodeBlock
        code={react ? example : svg}
        language={react ? "tsx" : "svg"}
        filename={react ? "Example.tsx" : file}
        copyLabel={react ? "Copy React" : "Copy SVG"}
        renderToolbar={copy => (
          <div className="export-toolbar">
            {example === undefined ? <strong>SVG only</strong> : (
              <SegmentedControl
                className="arc-segments"
                label="Export format"
                options={formats}
                value={format}
                onValueChange={setFormat}
              />
            )}
            <div className="export-commands">
              {copy}
              <ButtonLink variant="secondary" href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} download={file}>
                <Icon name="download" size={16} /> <span>Download SVG</span>
              </ButtonLink>
            </div>
          </div>
        )}
      />
      <p className="export-note">
        {example === undefined ? (
          filled && isPublishedReactIcon(icon.name, "refined")
            ? "Choose Refined for a React component. Filled icons are available as SVGs only."
            : <>This drawing is on the site, but not in either npm package at {publishedIconVersion}. Copy or download the SVG.</>
        ) : react ? (
          <><Link href="/docs/#react">Install @rivcurve/react</Link> first. Add a <code>title</code> if the icon conveys meaning on its own.</>
        ) : (
          <>Inline SVGs inherit your text color. <Link href="/docs/#current-color">See styling tips</Link></>
        )}
      </p>
    </section>
  );
}
