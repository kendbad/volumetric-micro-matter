import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';

function resolveGitInfo(): { commit: string; shortCommit: string; dirty: boolean; buildTime: string } {
  const buildTime = new Date().toISOString();
  try {
    const commit = execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
    const shortCommit = commit.slice(0, 8);
    const status = execSync('git status --porcelain', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
    return { commit, shortCommit, dirty: status.length > 0, buildTime };
  } catch {
    return { commit: 'uncommitted', shortCommit: 'dev-local', dirty: true, buildTime };
  }
}

export default defineConfig(() => {
  const git = resolveGitInfo();
  return {
    define: {
      __APP_COMMIT__: JSON.stringify(git.commit),
      __APP_SHORT_COMMIT__: JSON.stringify(git.shortCommit),
      __APP_DIRTY__: JSON.stringify(git.dirty),
      __APP_BUILD_TIME__: JSON.stringify(git.buildTime),
    },
    build: {
      target: 'es2022',
      sourcemap: false,
      minify: 'esbuild',
    },
  };
});
