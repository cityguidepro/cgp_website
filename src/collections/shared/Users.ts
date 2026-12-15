import { admitted } from '../../access/operator'
import type { CollectionConfig } from 'payload'
import { roles } from '../../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: { hidden: true, useAsTitle: 'email' },
  access: {
    admin: ({ req }) => admitted(req.user),
    read: ({ req }) => admitted(req.user) ? { id: { equals: req.user!.id } } : false,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  hooks: {
    beforeLogin: [({ user }) => {
      if (!admitted(user)) throw new Error('此账号没有社区管理权限')
      return user
    }],
  },
  fields: [{
    name: 'role',
    type: 'select',
    required: true,
    defaultValue: 'jkt-editor',
    options: roles.map(value => ({ label: value, value })),
    access: { update: ({ req }) => req.user?.role === 'super-admin' },
  }],
}
