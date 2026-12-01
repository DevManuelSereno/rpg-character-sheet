import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Sem isto o `next dev` escreve instruções para agentes no CLAUDE.md do projeto.
  agentRules: false,
}

export default nextConfig
