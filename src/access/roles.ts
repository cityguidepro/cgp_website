import type { Access, FieldAccess } from 'payload'

export type Role = 'cgp-operator' | 'super-admin' | 'jkt-editor' | 'jkt-publisher' | 'mochi-editor' | 'mochi-publisher'
export const roles: Role[] = ['cgp-operator', 'super-admin', 'jkt-editor', 'jkt-publisher', 'mochi-editor', 'mochi-publisher']

export const canReadSite = (site: 'jkt' | 'mochi'): Access => ({ req }) => {
  const role = req.user?.role as Role | undefined
  return Boolean(role === 'super-admin' || role === `${site}-editor` || role === `${site}-publisher`)
}
export const canEditSite = canReadSite
export const canPublishSite = (site: 'jkt' | 'mochi'): FieldAccess => ({ req }) => {
  const role = req.user?.role as Role | undefined
  return role === 'super-admin' || role === `${site}-publisher`
}
export const isAdmin: Access = ({ req }) => req.user?.role === 'super-admin'
export const isAuthenticated: Access = ({ req }) => Boolean(req.user)
