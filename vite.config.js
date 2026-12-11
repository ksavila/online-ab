import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'

const audioFiles = ['public/assets/audioA.mp3', 'public/assets/audioB.mp3']

// Date of the last commit that touched the audio files; falls back to the
// files' modified time when git is unavailable or they were never committed.
function audioUpdatedAt() {
  try {
    const date = execSync(`git log -1 --format=%cI -- ${audioFiles.join(' ')}`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    if (date) return new Date(date).toISOString()
  } catch {
    // fall through to file modified time
  }
  const newest = Math.max(...audioFiles.map((file) => statSync(file).mtimeMs))
  return new Date(newest).toISOString()
}

// Short hash of the audio contents, appended to the audio URLs so browsers
// re-download them only when the files actually change.
function audioVersion() {
  const hash = createHash('sha256')
  for (const file of audioFiles) hash.update(readFileSync(file))
  return hash.digest('hex').slice(0, 10)
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/online-ab/',
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    __AUDIO_UPDATED__: JSON.stringify(audioUpdatedAt()),
    __AUDIO_VERSION__: JSON.stringify(audioVersion()),
  },
})
