import React, { useState } from 'react';
import { Scissors } from 'lucide-react';
import { ModalDialog, MoneyText, SelectInput, StatusBadge } from '../kit';
import { defaultSalonData } from '../../data/defaultSalonData';
import { calculateServiceEconomics } from '../../utils/pricingCalculations';

const muted = 'text-[var(--text-secondary)]';
const row = 'flex items-center justify-between gap-3 py-2.5';
const divided = 'divide-y divide-[var(--border-subtle)]';
function Pricing({ salonData }) {
  const [serviceId, select] = useState(salonData.services[0]?.id);
  const [extraTime, setExtraTime] = useState(false);
  const service = salonData.services.find(s => s.id === serviceId) || salonData.services[0];
  if (!service) return <p>Add a service to see its price breakdown.</p>;
  const original = calculateServiceEconomics(service, salonData);
  const cost = extraTime ? calculateServiceEconomics({
    ...service, durationMinutes: original.durationMinutes + 15, handsOnMinutes: original.handsOnMinutes,
  }, salonData) : original;
  const rows = [
    ['Products and supplies', cost.productCost],
    ['Stylist time · ' + cost.handsOnMinutes + ' min', cost.laborCost],
    ['Chair overhead · ' + cost.durationMinutes + ' min', cost.overheadCost],
    ['Commission · ' + cost.commissionPercent + '%', cost.currentCommissionAmt],
  ];
  return (
    <div className="space-y-4">
      <SelectInput label="Service" value={serviceId} onChange={e => { select(e.target.value); setExtraTime(false); }}>
        {salonData.services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </SelectInput>
      <div className="pro-panel px-4 py-2">
        <div className={row + ' font-semibold text-base'}>Menu price <MoneyText currency={salonData.salonInfo.currency} value={cost.currentMenuPrice} /></div>
        <dl className={divided}>
          {rows.map(([label, amount]) => (
            <div key={label} className={row}>
              <dt className={muted}>{label}</dt>
              <dd><MoneyText currency={salonData.salonInfo.currency} value={amount} showDecimals /></dd>
            </div>
          ))}
          <div className={row + ' font-medium'}><dt>Total cost</dt><dd><MoneyText currency={salonData.salonInfo.currency} value={cost.totalCurrentCost} showDecimals /></dd></div>
        </dl>
        <div className={row + ' font-semibold text-base'} aria-live="polite">
          <span>Estimated {cost.currentNetProfit < 0 ? 'loss' : 'profit'}</span>
          <MoneyText currency={salonData.salonInfo.currency} value={Math.abs(cost.currentNetProfit)} showDecimals />
        </div>
      </div>
      <div>
        <p className="font-medium">What if the chair stays occupied?</p>
        <p className={'mt-1 leading-5 ' + muted}>Rent and utilities continue while colour develops. Stylist cost only covers hands-on time.</p>
        <label className="flex items-center gap-2 min-h-11 cursor-pointer font-medium mt-1">
          <input type="checkbox" className="size-5 focus-ring accent-[var(--brand)]" checked={extraTime} onChange={e => setExtraTime(e.target.checked)} />
          Add 15 minutes of waiting time
        </label>
        <p role="status" className={muted}>{extraTime
          ? <>Extra chair cost <MoneyText currency={salonData.salonInfo.currency} value={cost.overheadCost - original.overheadCost} showDecimals />. Your saved price stays the same.</>
          : <>Change the service to compare another price.</>}</p>
      </div>
      <div className="space-y-2">
        <StatusBadge tone={cost.healthStatus === 'low-margin' ? 'warning' : cost.healthStatus}
          label={{ healthy: 'Healthy', 'low-margin': 'Tight', loss: 'Losing money' }[cost.healthStatus]} />
        <p className={'text-xs leading-5 ' + muted}>This price leaves a {cost.currentNetMarginPercent.toFixed(1)}% margin. For a {cost.targetMarginPercent}% target after commission, the suggested price rounds to <MoneyText currency={salonData.salonInfo.currency} value={cost.recommendedPrice} />.</p>
      </div>
    </div>
  );
}

export default function HowItWorksModal({ isOpen, onClose, salonData = defaultSalonData }) {
  if (!isOpen) return null;
  return (
    <ModalDialog isOpen onClose={onClose} size="md" icon={Scissors} title="How service pricing works">
      <Pricing salonData={salonData} />
    </ModalDialog>
  );
}
