/** DB 함수 이름. 함수는 supabase/migrations의 create_notification_functions에 있다. */
type DatabaseFunction =
  | 'prepare_notifications'
  | 'claim_deliveries'
  | 'record_deliveries'
  | 'check_daily_run'
  | 'list_admin_emails'
  | 'record_admin_email'

export type CallDatabase = <T = void>(name: DatabaseFunction, parameters?: object) => Promise<T>

/** 서버 비밀 키로 DB 함수를 부른다. */
export function createDatabase(url: string, secretKey: string): CallDatabase {
  return async <T>(name: DatabaseFunction, parameters: object = {}) => {
    const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: secretKey, 'content-type': 'application/json' },
      body: JSON.stringify(parameters),
      signal: AbortSignal.timeout(30_000),
    })
    const text = await response.text()
    if (!response.ok) throw new Error(`${name}: ${response.status} ${text}`)
    return (text === '' ? undefined : JSON.parse(text)) as T
  }
}
