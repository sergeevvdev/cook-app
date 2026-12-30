import path from 'node:path'
import type { NextConfig } from 'next'

const repositoryRoot = path.resolve(process.cwd(), '..')

const nextConfig: NextConfig = {
  turbopack: { root: repositoryRoot },
  outputFileTracingRoot: repositoryRoot,
  output: process.env.NEXT_STANDALONE === '1' ? 'standalone' : undefined,
  agentRules: false,
  experimental: { agentUpgrade: false },
  serverExternalPackages: ['better-sqlite3']
}

export default nextConfig
