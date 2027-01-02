import { readFileSync } from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'

/** Apps Script처럼 한 전역 공간에 올릴 순수 함수 파일들(main.js는 Apps Script 전용이라 제외) */
const PURE_FILES = ['common.js', 'config.js', 'signups.js', 'metrics.js', 'dashboard.js']

/**
 * apps-script의 순수 함수 파일을 한 전역 공간에서 실행하고 그 전역 객체를 돌려준다.
 * Apps Script가 파일을 합쳐 실행하는 방식과 같다.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function loadScripts(): any {
  const context = vm.createContext({})
  for (const file of PURE_FILES) {
    const code = readFileSync(path.resolve(import.meta.dirname, '..', file), 'utf8')
    vm.runInContext(code, context, { filename: file })
  }
  return context
}
