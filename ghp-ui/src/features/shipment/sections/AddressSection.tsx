import { Card, CardHeader, CardBody } from '@/components/Card'
import { L } from '@/i18n/labels'
import { AddressBlock } from '../components/AddressBlock'

interface Props { readOnly: boolean }

export function AddressSection({ readOnly }: Props) {
  return (
    <Card>
      <CardHeader anchorId="sec-address" title={`${L.sectionAddress.zh} / ${L.sectionAddress.en}`} />
      <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AddressBlock prefix="shipTo" titleKey="shipTo" readOnly={readOnly} />
        <AddressBlock prefix="billTo" titleKey="billTo" readOnly={readOnly} />
      </CardBody>
    </Card>
  )
}
