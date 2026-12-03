import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Create a client account',
  description: 'Create an eventguru client account to request a date and keep your event planning in one place.',
  openGraph: {
    title: 'Create a client account',
    description: 'Start planning your wedding or milestone event with Mr. E.',
    images: ['/images/gallery/long-banquet-table-tall-florals-candelabra.jpg'],
  },
}

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children
}
