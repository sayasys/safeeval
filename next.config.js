/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  serverExternalPackages: ['@anthropic-ai/sdk'],
  // The hiring-panel pages /for-reviewers and /decisions were collapsed into
  // /about sub-tabs. Permanently (308) redirect the legacy paths so any
  // external links survive; the URL fragment (e.g. #closed-set-discipline) is
  // reapplied by the browser to the redirect target. /retro was retired
  // entirely and intentionally 404s.
  async redirects() {
    return [
      {
        source: '/for-reviewers',
        destination: '/about/for-reviewers',
        permanent: true,
      },
      {
        source: '/decisions',
        destination: '/about/decisions',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
