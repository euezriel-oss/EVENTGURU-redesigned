import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { EditorialImage } from '@/components/EditorialImage'

describe('EditorialImage', () => {
  it('renders a blurred loading background while preserving responsive sizing', () => {
    const markup = renderToStaticMarkup(
      <EditorialImage
        src="/images/gallery/long-banquet-table-tall-florals-candelabra.jpg"
        alt="Banquet table styled with tall flowers"
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
      />,
    )

    expect(markup).toContain('loading="lazy"')
    expect(markup).toContain('sizes="(max-width: 768px) 100vw, 50vw"')
    expect(markup).toContain('background-image:url(')
  })
})
