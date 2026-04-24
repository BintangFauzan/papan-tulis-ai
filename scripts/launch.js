import { execSync, spawn } from 'child_process'
import { existsSync } from 'fs'
import { setTimeout as sleep } from 'timers/promises'
import open from 'open'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, '..')

async function main() {
  // Step 1: Build client jika belum ada
  const distPath = path.join(ROOT, 'client-dist')
  if (!existsSync(distPath)) {
    console.log('📦 Building React client...')
    execSync('npm run client:build', { cwd: ROOT, stdio: 'inherit' })
    console.log('✅ Build complete.')
  }

  // Step 2: Start server
  console.log('🚀 Starting servers...')
  const serverProcess = spawn('node', ['server/index.js'], {
    cwd: ROOT,
    stdio: 'inherit'
  })

  // Step 3: Tunggu server siap
  await sleep(1500)

  // Step 4: Buka browser
  await open('http://localhost:3000')

  // Step 5: Print instruksi
  console.log(`
============================================
  🎨  AI Whiteboard is ready!
============================================

  Browser : http://localhost:3000
  WS      : ws://localhost:3001

  Open a NEW terminal and run:
    cd ai-whiteboard
    gemini

  Then try these prompts:
    "Draw a simple mountain landscape"
    "Sketch a cat face"
    "Write Hello World in the center"
    "Draw a circle in the middle"

  Press Ctrl+C to stop all servers.
============================================
  `)

  // Step 6: Handle Ctrl+C
  process.on('SIGINT', () => {
    console.log('\n👋 Shutting down...')
    serverProcess.kill()
    process.exit(0)
  })
}

main().catch(console.error)