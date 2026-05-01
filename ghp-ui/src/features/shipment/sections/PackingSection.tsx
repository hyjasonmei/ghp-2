import { useFieldArray, useFormContext } from 'react-hook-form'
import { Plus } from 'lucide-react'
import { Card, CardHeader, CardBody } from '@/components/Card'
import { Button } from '@/components/ui/button'
import { L, bi } from '@/i18n/labels'
import { ShippingUom, PackingUom } from '@/domain/enums'
import { AccordionLineCard } from '../components/AccordionLineCard'
import type { ShipmentFormValues } from '../schema'

interface Props { readOnly: boolean }

export function PackingSection({ readOnly }: Props) {
  const { control, watch } = useFormContext<ShipmentFormValues>()
  const { fields, append, remove } = useFieldArray({ control, name: 'packingLines' })
  const shipmentId = watch('id')

  const handleAdd = () => {
    append({
      id: `new-line-${Date.now()}`,
      shipmentId,
      sortOrder: fields.length,
      bcOrderLineNo: '',
      itemNo: '',
      description: '',
      containerNo: null,
      shippingUom: ShippingUom.PCS,
      shippingQty: 0,
      packingUom: PackingUom.CTN,
      qtyPerPackingUom: 0,
      packingNwPerUom: null,
      cartonFrom: null,
      cartonTo: null,
      totalNw: null,
      totalGw: null,
      totalMeas: null,
      subLines: [],
    })
  }

  return (
    <Card>
      <CardHeader anchorId="sec-packing" title={`${L.sectionPacking.zh} / ${L.sectionPacking.en}`} />
      <CardBody className="space-y-3">
        {fields.length === 0 && <p className="text-sm text-[var(--ghp-text-muted)]">No packing lines yet.</p>}
        {fields.map((f, idx) => (
          <AccordionLineCard key={f.id} index={idx} readOnly={readOnly} onDelete={() => remove(idx)} />
        ))}
        {!readOnly && (
          <Button type="button" variant="secondary" onClick={handleAdd} className="w-full">
            <Plus size={14} /> {bi('addPackingLine')}
          </Button>
        )}
      </CardBody>
    </Card>
  )
}
