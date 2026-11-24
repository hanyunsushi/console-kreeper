/** Fixed chrome uses layout-viewport coordinates. Document scroll is not part of this offset. */
export function shellVisualViewport(
  { offsetTop, width, height, scale }: Pick<VisualViewport, 'offsetTop' | 'width' | 'height' | 'scale'>,
  layoutWidth: number,
  layoutHeight: number,
) {
  // At unit scale, a mismatched width can still be the previous orientation.
  // Allow subpixel rounding but don't resize the chrome from that sample.
  if (!Number.isFinite(width) || layoutWidth <= 0 || Math.abs(width - layoutWidth) > 1) return null
  if (scale !== 1 || !Number.isFinite(offsetTop) || !Number.isFinite(height) || height <= 0 || layoutHeight <= 0) return null
  const top = Math.max(0, offsetTop)
  return { top, height, bottomGap: Math.max(0, layoutHeight - top - height) }
}
