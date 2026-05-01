import type { SupplierDto } from '@/services/types'

export const supplierFixtures: SupplierDto[] = [
  {
    id: 1,
    code: 'AMTROL',
    companyName: 'AMTROL Test Co.',
    taxId: '12345678',
    phone: '+886-2-26591119',
    address: '9th Fl., No. 298, Rueiguang Rd., Neihu, Taipei, 114063, Taiwan',
    bankName: 'Cathay United Bank',
    bankAccount: '012-345-678901',
    isApproved: true,
  },
]
