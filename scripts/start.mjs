import { existsSync } from 'node:fs'

if (existsSync('.env')) process.loadEnvFile()

process.env.PORT ||= '8899'
await import('../.output/server/index.mjs')
