import { useState } from 'react'
import { fetchInfo, infoUrl, type InfoResult } from '../api-test/info.ts'

export function ApiTestPage() {
  const [result, setResult] = useState<InfoResult | null>(null)
  const [loading, setLoading] = useState(false)

  async function load() {
    setLoading(true)
    setResult(await fetchInfo())
    setLoading(false)
  }

  return (
    <section className="panel api-test" aria-label="API Test">
      <p className="panel-copy">GET {infoUrl}</p>
      {loading ? <p className="panel-copy">Loading the API.</p> : null}
      {!loading && result && !result.ok ? (
        <p className="calculator-error" role="alert">
          {result.error}
        </p>
      ) : null}
      {!loading && result?.ok ? (
        <dl className="api-test-details">
          <div>
            <dt>Status</dt>
            <dd>{result.status}</dd>
          </div>
          <div>
            <dt>Name</dt>
            <dd>{result.name}</dd>
          </div>
          <div>
            <dt>Environment</dt>
            <dd>{result.environment}</dd>
          </div>
          <div>
            <dt>Version</dt>
            <dd>{result.version}</dd>
          </div>
        </dl>
      ) : null}
      <button type="button" className="calculator-submit" onClick={() => void load()} disabled={loading}>
        {result ? 'Try again' : 'Call API'}
      </button>
    </section>
  )
}
