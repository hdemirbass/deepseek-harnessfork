import type { IconProps } from './icons/props.ts'

/** Display options for the product wordmark. */
export interface BrandWordmarkProps extends IconProps {
  /** Whether to include the leading study mark; defaults to true. */
  includeMark?: boolean | undefined
}

/** Product name shown by the neutral wordmark. */
export const PRODUCT_WORDMARK = 'hdemirbassstudyclub'

/** Neutral two-letter study mark; kept out of JSX text for i18n gates. */
export const PRODUCT_MARK_INITIALS = 'hs'

/**
 * Render the product wordmark as plain text art: no upstream vendor logo or
 * trademark is embedded in the client bundle.
 * @param props.size - height in px (default 24; width follows the selected artwork).
 * @param props.className - extra class for layout placement.
 * @param props.includeMark - whether to include the leading study mark.
 * @returns the wordmark svg (aria-hidden decorative brand art).
 */
export function BrandWordmark({ size = 24, className, includeMark = true }: BrandWordmarkProps) {
  const width = includeMark ? 182 : 156
  return (
    <svg
      width={(size * width) / 24}
      height={size}
      className={className}
      viewBox={includeMark ? '0 0 182 24' : '26 0 156 24'}
      fill="none"
      aria-hidden="true"
    >
      {includeMark && (
        <>
          <rect x="0" y="2" width="20" height="20" rx="6" fill="currentColor" />
          <text x="10" y="16.5" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="system-ui, sans-serif" fill="var(--dsw-alias-label-primary-inverted, #fff)">{PRODUCT_MARK_INITIALS}</text>
        </>
      )}
      <text
        x={includeMark ? 26 : 28}
        y="16.5"
        fontSize="11.5"
        fontWeight="600"
        letterSpacing="-0.2"
        fontFamily="system-ui, -apple-system, sans-serif"
        fill="currentColor"
      >
        {PRODUCT_WORDMARK}
      </text>
    </svg>
  )
}
