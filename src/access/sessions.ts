import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

// Payload's array writer upserts the entire parent row. Our parent is a
// restricted view of Content Hub users. Only session rows belong to this app.
export function installSessionWriter({ db }: Payload) {
  const update = db.updateOne.bind(db)
  const write: typeof db.updateOne = async (args) => {
    const { id, data, req } = args
    if (args.collection !== 'users' || !id || !Array.isArray(data.sessions)) {
      return update(args)
    }
    const tx = req?.transactionID && db.sessions?.[await req.transactionID]?.db
    const connection = (tx || db.drizzle) as typeof db.drizzle
    const rows = JSON.stringify(data.sessions.map(({ id, createdAt, expiresAt }) => ({
      id, createdAt, expiresAt,
    })))
    await connection.execute(sql`
      WITH incoming AS (
        SELECT value->>'id' AS sid, ord::int AS pos,
          (value->>'createdAt')::timestamptz AS created,
          (value->>'expiresAt')::timestamptz AS expires
        FROM jsonb_array_elements(${rows}::jsonb) WITH ORDINALITY AS item(value,ord)
      ), removed AS (
        DELETE FROM cgp_private.users_sessions WHERE _parent_id = ${id}
          AND NOT EXISTS (SELECT 1 FROM incoming WHERE sid = users_sessions.id)
      )
      INSERT INTO cgp_private.users_sessions (_parent_id, _order, id, created_at, expires_at)
        SELECT ${id}, pos, sid, created, expires FROM incoming
      ON CONFLICT (id) DO UPDATE SET _order = excluded._order, expires_at = excluded.expires_at
        WHERE users_sessions._parent_id = excluded._parent_id
    `)
    return data
  }
  db.updateOne = write
}
