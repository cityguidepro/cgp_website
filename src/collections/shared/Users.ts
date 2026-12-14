import type { CollectionConfig } from 'payload'
import { roles } from '../../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: { hidden: true, useAsTitle: 'email' },
  access: {
    admin: ({ req }) => req.user?.role === 'super-admin',
    read: ({ req }) => req.user?.role === 'super-admin' ? { id: { equals: req.user.id } } : false,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  hooks: {
    beforeLogin: [({ user }) => {
      if (user.role !== 'super-admin') throw new Error('此账号没有社区管理权限')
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
