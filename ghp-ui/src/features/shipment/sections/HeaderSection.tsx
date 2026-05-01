import { Controller, useFormContext } from 'react-hook-form'
import { Card, CardHeader, CardBody } from '@/components/Card'
import { BilingualLabel } from '@/components/BilingualLabel'
import { SegmentedControl } from '@/components/SegmentedControl'
import { Input } from '@/components/ui/input'
import { TransportMode, TransportModeLabel } from '@/domain/enums'
import { L } from '@/i18n/labels'
import type { ShipmentFormValues } from '../schema'

interface Props { readOnly: boolean }

const TRANSPORT_OPTIONS = [
  { value: TransportMode.AIR,   label: TransportModeLabel[TransportMode.AIR].en },
  { value: TransportMode.SEA,   label: TransportModeLabel[TransportMode.SEA].en },
  { value: TransportMode.TRUCK, label: TransportModeLabel[TransportMode.TRUCK].en },
]

export function HeaderSection({ readOnly }: Props) {
  const { register, control, watch } = useFormContext<ShipmentFormValues>()
  const mode = watch('transportMode')

  return (
    <Card>
      <CardHeader anchorId="sec-header" title={`${L.sectionHeader.zh} / ${L.sectionHeader.en}`} />
      <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="bcSalesOrderNo">
          <Input value={watch('bcSalesOrderNo')} disabled />
        </Field>
        <Field label="shipmentNo">
          <Input value={watch('shipmentNo')} disabled />
        </Field>
        <Field label="invoiceDate">
          <Input type="date" disabled={readOnly} {...register('invoiceDate')} />
        </Field>
        <Field label="transportMode">
          <Controller
            control={control}
            name="transportMode"
            render={({ field }) => (
              <SegmentedControl
                value={field.value}
                options={TRANSPORT_OPTIONS}
                onChange={field.onChange}
                disabled={readOnly}
              />
            )}
          />
        </Field>

        {mode === TransportMode.AIR && (
          <>
            <Field label="flightNo">       <Input disabled={readOnly} {...register('flightNo')} /></Field>
            <Field label="flightRoute">    <Input disabled={readOnly} {...register('flightRoute')} placeholder="TPE-AUH EY899/27JAN" /></Field>
          </>
        )}
        {mode === TransportMode.SEA && (
          <Field label="vesselName"><Input disabled={readOnly} {...register('vesselName')} /></Field>
        )}

        <Field label="onBoardDate"><Input type="date" disabled={readOnly} {...register('onBoardDate')} /></Field>
        <Field label="eta">        <Input type="date" disabled={readOnly} {...register('eta')} /></Field>
        <Field label="portOfDeparture">  <Input disabled={readOnly} {...register('portOfDeparture')} /></Field>
        <Field label="portOfDestination"><Input disabled={readOnly} {...register('portOfDestination')} /></Field>
        <Field label="mawbOrBlNo">       <Input disabled={readOnly} {...register('mawbOrBlNo')} /></Field>
      </CardBody>
    </Card>
  )
}

function Field({ label, children }: { label: keyof typeof L; children: React.ReactNode }) {
  return (
    <div>
      <BilingualLabel k={label} className="mb-1" />
      {children}
    </div>
  )
}
