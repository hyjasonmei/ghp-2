import { useFormContext } from 'react-hook-form'
import { Card, CardHeader, CardBody } from '@/components/Card'
import { BilingualLabel } from '@/components/BilingualLabel'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { L } from '@/i18n/labels'
import type { ShipmentFormValues } from '../schema'

interface Props { readOnly: boolean }

export function MarkSection({ readOnly }: Props) {
  const { register } = useFormContext<ShipmentFormValues>()
  return (
    <Card>
      <CardHeader anchorId="sec-mark" title={`${L.sectionMark.zh} / ${L.sectionMark.en}`} />
      <CardBody className="space-y-4">
        <div>
          <BilingualLabel k="markContent" className="mb-1" />
          <Textarea
            rows={6}
            disabled={readOnly}
            placeholder="AMTROL-ALFA&#10;PO# 178201&#10;C/NO. 1-127&#10;MADE IN TAIWAN"
            {...register('markContent')}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <BilingualLabel k="buyerPoNo" className="mb-1" />
            <Input disabled={readOnly} {...register('buyerPoNo')} />
          </div>
          <div>
            <BilingualLabel k="madeIn" className="mb-1" />
            <Input disabled={readOnly} {...register('madeIn')} />
          </div>
        </div>
      </CardBody>
    </Card>
  )
}
