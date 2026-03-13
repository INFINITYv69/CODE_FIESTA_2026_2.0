/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true, // For hackathon speed
  },
  eslint: {
    ignoreDuringBuilds: true, // For hackathon speed
  },
}

module.exports = nextConfig
