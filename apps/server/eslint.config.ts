import { createBaseConfig } from '@syntopica/eslint-config/base'
import { createCodeQualityConfig } from '@syntopica/eslint-config/code-quality'
import { createNodeConfig } from '@syntopica/eslint-config/node'

export default [
  ...createBaseConfig({ tsconfigRootDir: import.meta.dirname }),
  ...createNodeConfig(),
  ...createCodeQualityConfig(),
  {
    // The server reads operator-owned configuration from SYNTOPICA_DATA, and its
    // tests write fixtures into temporary directories: paths are never request input.
    // State paths derive from SYNTOPICA_DATA, never request input. stableNodePath
    // probes the installing shell's PATH when printing a plist.
    files: [
      'src/fs/readJsonFile.ts',
      'src/launchd/readPlistTemplate.ts',
      'src/launchd/stableNodePath.ts',
      'src/adapters/worker/readWorkerToken.ts',
      'src/adapters/atrium/readStatusFile.ts',
      'src/pending/listTaduTaskFiles.ts',
      'src/pending/readCappedTodoFile.ts',
      'src/pending/readTaduItems.ts',
      'src/pending/readTaduTask.ts',
      'src/adapters/synthetic/createSyntheticAdapter.ts',
      'src/state/ensureStateDir.ts',
      'src/state/openDatabase.ts',
      'src/watch/readFailureCount.ts',
      'src/watch/writeFailureCount.ts',
      'src/**/*.test.ts',
      'src/test/**/*.ts',
    ],
    rules: { 'security/detect-non-literal-fs-filename': 'off' },
  },
  {
    // Static web files: the path is checked by isUnsafeWebPath and realpath-confined to webRoot.
    files: [
      'src/http/resolveWebFile.ts',
      'src/http/resolveWebRoot.ts',
      'src/http/serveWeb.ts',
    ],
    rules: { 'security/detect-non-literal-fs-filename': 'off' },
  },
]
