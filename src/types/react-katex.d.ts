/**
 * Type declaration for `react-katex`.
 * The package ships no .d.ts file and @types/react-katex does not exist on npm.
 * This shim provides the minimal typed surface used in this project.
 */
declare module 'react-katex' {
  import { FC } from 'react';

  interface KatexProps {
    /** LaTeX math string to render */
    math: string;
    /** If true, KaTeX errors are rendered inline instead of thrown */
    errorColor?: string;
    /** Additional CSS class name */
    className?: string;
    /** Render configuration passed to KaTeX */
    settings?: Record<string, unknown>;
  }

  /** Renders math in display (block) mode */
  export const BlockMath: FC<KatexProps>;

  /** Renders math inline */
  export const InlineMath: FC<KatexProps>;
}
