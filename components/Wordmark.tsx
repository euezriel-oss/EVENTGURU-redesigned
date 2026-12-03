import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react'

type Size = 'sm' | 'md' | 'lg'

type WordmarkProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  size?: Size
  animate?: boolean
  /**
   * light (default): deepened brand hues for light page surfaces (>=3:1).
   * vivid: original bright hues, ONLY over naturally dark surfaces such as a
   * darkened photograph — never inside a drawn black box.
   */
  tone?: 'light' | 'vivid'
}

const letterGroups = [
  { letters: 'ev', light: '#00798A', vivid: '#02E8F7' },
  { letters: 'e', light: '#C4001A', vivid: '#F7031F' },
  { letters: 'nt', light: '#00798A', vivid: '#02E8F7' },
  { letters: 'guru', light: '#007A45', vivid: '#03F585' },
]

function lettersFor(tone: 'light' | 'vivid') {
  return letterGroups.flatMap(({ letters: group, ...colors }) =>
    Array.from(group, (letter) => ({ letter, color: colors[tone] })),
  )
}

export const Wordmark = forwardRef<HTMLSpanElement, WordmarkProps>(
  ({ size = 'md', animate = false, tone = 'light', className = '', ...props }, ref) => (
    <span
      ref={ref}
      className={`eg-wordmark eg-wordmark--${size}${animate ? ' eg-wordmark--animate' : ''}${tone === 'vivid' ? ' eg-wordmark--vivid' : ''}${className ? ` ${className}` : ''}`}
      translate="no"
      {...props}
    >
      <span className="eg-wordmark-tagline" aria-hidden="true">
        <span>E.L.A. WEDDING</span>
        <span>&amp; EVENT DECORS</span>
      </span>
      {' '}
      <span className="eg-wordmark-letters" role="img" aria-label="eventguru">
        {lettersFor(tone).map(({ letter, color }, index) => (
          <span
            key={`${letter}-${index}`}
            className="eg-wordmark-letter"
            aria-hidden="true"
            style={{ color, '--eg-letter-index': index } as CSSProperties}
          >
            {letter}
          </span>
        ))}
      </span>
    </span>
  ),
)

Wordmark.displayName = 'Wordmark'
