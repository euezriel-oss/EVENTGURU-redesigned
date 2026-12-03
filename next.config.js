/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // All images are local (public/images/gallery/, private-assets/flyers/).
    // No remote patterns needed.
    formats: ['image/avif', 'image/webp'],
  },
}

module.exports = nextConfig