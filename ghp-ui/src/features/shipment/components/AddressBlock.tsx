import { useFormContext } from 'react-hook-form'
import { BilingualLabel } from '@/components/BilingualLabel'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { ShipmentFormValues } from '../schema'
import type { LabelKey } from '@/i18n/labels'

interface Props {
  prefix: 'shipTo' | 'billTo'
  titleKey: LabelKey
  readOnly: boolean
}

export function AddressBlock({ prefix, titleKey, readOnly }: Props) {
  const { register } = useFormContext<ShipmentFormValues>()
  return (
    <div>
      <BilingualLabel k={titleKey} className="mb-2 text-sm font-semibold" />
      <div className="space-y-3">
        <Input disabled={readOnly} placeholder="Company" {...register(`${prefix}.company`)} />
        <Textarea disabled={readOnly} placeholder="Address" rows={3} {...register(`${prefix}.address`)} />
        <div className="grid grid-cols-2 gap-3">
          <Input disabled={readOnly} placeholder="Phone" {...register(`${prefix}.phone`)} />
          <Input disabled={readOnly} placeholder="Contact" {...register(`${prefix}.contact`)} />
        </div>
        <Input disabled={readOnly} placeholder="VAT No." {...register(`${prefix}.vatNo`)} />
      </div>
    </div>
  )
}
