import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useForm, FormProvider, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronLeft, Printer } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/StatusBadge'
import { StickyAnchorNav } from '@/components/StickyAnchorNav'
import { useShipment, useUpdateShipment, useSubmitShipment } from '@/services/shipments'
import { ShipmentStatus } from '@/domain/enums'
import { shipmentFormSchema, type ShipmentFormValues } from './schema'
import { L, bi } from '@/i18n/labels'
import { HeaderSection } from './sections/HeaderSection'
import { AddressSection } from './sections/AddressSection'
import { MarkSection } from './sections/MarkSection'
import { PackingSection } from './sections/PackingSection'

const ANCHORS = [
  { id: 'sec-header',  label: `${L.sectionHeader.zh} / ${L.sectionHeader.en}` },
  { id: 'sec-address', label: `${L.sectionAddress.zh} / ${L.sectionAddress.en}` },
  { id: 'sec-mark',    label: `${L.sectionMark.zh} / ${L.sectionMark.en}` },
  { id: 'sec-packing', label: `${L.sectionPacking.zh} / ${L.sectionPacking.en}` },
]

export function ShipmentForm() {
  const { id } = useParams<{ id: string }>()
  const { data: shipment, isLoading } = useShipment(id)
  const updateMut = useUpdateShipment()
  const submitMut = useSubmitShipment()

  const form = useForm<ShipmentFormValues>({
    resolver: zodResolver(shipmentFormSchema) as Resolver<ShipmentFormValues>,
    mode: 'onBlur',
    defaultValues: undefined,
  })

  useEffect(() => {
    if (shipment) form.reset(shipment as unknown as ShipmentFormValues)
  }, [shipment, form])

  if (isLoading || !shipment) {
    return <div className="p-8 text-sm text-[var(--ghp-text-muted)]">Loading…</div>
  }

  const readOnly = shipment.status !== ShipmentStatus.Draft

  const handleSaveDraft = form.handleSubmit(async (values) => {
    await updateMut.mutateAsync({ id: shipment.id, patch: values })
    toast.success(bi('draftSaved'))
  })

  const handleSubmit = form.handleSubmit(async (values) => {
    await updateMut.mutateAsync({ id: shipment.id, patch: values })
    await submitMut.mutateAsync(shipment.id)
    toast.success(bi('submitted'))
  })

  return (
    <FormProvider {...form}>
      <div className="sticky top-0 z-30 bg-white border-b border-[var(--ghp-border)]">
        <div className="max-w-[1200px] mx-auto h-14 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm">
              <Link to="/shipments"><ChevronLeft size={14} /> {bi('back')}</Link>
            </Button>
            <span className="font-semibold tabular-nums">{shipment.shipmentNo}</span>
            <StatusBadge status={shipment.status} />
          </div>
          <div className="flex items-center gap-2">
            {!readOnly && (
              <>
                <Button variant="secondary" onClick={handleSaveDraft} disabled={updateMut.isPending}>
                  {bi('saveDraft')}
                </Button>
                <Button variant="primary" onClick={handleSubmit} disabled={updateMut.isPending || submitMut.isPending}>
                  {bi('submit')}
                </Button>
              </>
            )}
            <Button asChild variant="secondary" size="icon" title={bi('print')}>
              <Link to={`/shipments/${shipment.id}/print`} target="_blank"><Printer size={14} /></Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-[1fr_12rem] gap-6">
        <div className="space-y-5">
          <HeaderSection readOnly={readOnly} />
          <AddressSection readOnly={readOnly} />
          <MarkSection readOnly={readOnly} />
          <PackingSection readOnly={readOnly} />
        </div>
        <StickyAnchorNav anchors={ANCHORS} />
      </div>
    </FormProvider>
  )
}
