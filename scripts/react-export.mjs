// Keep catalog examples and the generated @rivcurve/react entry point in sync.
/** @param {string} name */
export function componentName(name) {
  return name.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("") + "Icon";
}

/**
 * @param {string} name
 * @param {number} size
 */
export function reactExample(name, size) {
  const component = componentName(name);
  return `import { ${component} } from '@rivcurve/react';

export default function Example() {
  return <${component} size={${size}} />;
}`;
}
