import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Access your eventguru planning, booking, and event coordination account.',
  openGraph: {
    title: 'Log in',
    description: 'Continue planning your celebration with Mr. E.',
    images: ['/images/gallery/shoes-rings-invitation-white-roses.jpg'],
  },
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children
}
