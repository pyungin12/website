import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

// Gives `next dev` the Cloudflare bindings (R2 bucket, assets).
initOpenNextCloudflareForDev()

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ['192.168.1.167', 'localhost'],
}

export default nextConfig