"use client";

import Link from "next/link";
import { useState } from "react";
import { CodeBlock } from "@/components/arc/code-block/code-block";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { findIcon, iconSvg } from "@/lib/catalog";
import { reactExample } from "../../../scripts/react-export.mjs";

const formats = [
  { value: "react", label: "React" },
  { value: "svg", label: "SVG" },
];

export function PackageExample() {
  const [selected, choose] = useState("react");
  const icon = findIcon("folder-open");
  if (!icon) return null;
  const react = selected === "react";

  return (
    <div className="package-example">
      <SegmentedControl
        className="arc-segments"
        options={formats}
        value={selected}
        label="Example format"
        onValueChange={choose}
      />
      <CodeBlock
        key={selected}
        code={react ? reactExample(icon.name, 20) : iconSvg(icon, 20)}
        language={react ? "tsx" : "svg"}
        filename={react ? "Example.tsx" : "folder-open.svg"}
        copyLabel={react ? "Copy React" : "Copy SVG"}
      />
      <Link href={react ? "/docs/#react" : "/docs/#svg"} className="text-link">
        {react ? "Install @rivcurve/react" : "Read the SVG guide"} <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
