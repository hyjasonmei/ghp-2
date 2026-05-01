import type { UserDto } from '@/services/types'

export const userFixtures: UserDto[] = [
  {
    id: 'user-owner-001',
    userName: 'amtrol_owner',
    email: 'owner@amtrol.test',
    contactName: 'Eduardo Costa',
    phone: '+886-2-26591119',
    supplierId: 1,
    isApproved: true,
    isAdmin: false,
  },
  {
    id: 'user-member-001',
    userName: 'amtrol_member',
    email: 'shipping@amtrol.test',
    contactName: 'Shipping Dept.',
    phone: null,
    supplierId: 1,
    isApproved: true,
    isAdmin: false,
  },
  {
    id: 'admin-001',
    userName: 'gh_admin',
    email: 'admin@grandhall.test',
    contactName: 'GH Admin',
    phone: null,
    supplierId: null,
    isApproved: true,
    isAdmin: true,
  },
]

export const currentUserId = 'user-owner-001'
