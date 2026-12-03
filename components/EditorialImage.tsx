import Image, { type ImageProps } from 'next/image'

export type EditorialImageProps = Omit<ImageProps, 'placeholder' | 'blurDataURL'>

// Dynamic owner-selected photos cannot use Next's static-import blur metadata.
const EDITORIAL_BLUR_DATA_URL =
  'data:image/svg+xml;charset=utf-8,%3Csvg xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22 viewBox%3D%220 0 8 8%22%3E%3Crect width%3D%228%22 height%3D%228%22 fill%3D%22%23eee9e2%22%2F%3E%3C%2Fsvg%3E'

export function EditorialImage({ alt, ...props }: EditorialImageProps) {
  return <Image alt={alt} placeholder="blur" blurDataURL={EDITORIAL_BLUR_DATA_URL} {...props} />
}
