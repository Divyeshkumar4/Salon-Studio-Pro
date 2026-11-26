import React from 'react';
import { BookOpen, FlaskConical, Scissors, Building2, TrendingUp } from 'lucide-react';
import { ModalDialog, Button, StatusBadge, MoneyText } from '../kit';

export default function HowItWorksModal({ isOpen, onClose, currency = '₹' }) {
  const pillars = [
    {
      step: '1',
      Icon: FlaskConical,
      title: 'Measured products',
      body: 'Every gram of color, serum, shampoo, or foil used in a treatment is priced from your exact wholesale jar cost.',
      exampleLabel: 'Example (100g tube + developer)',
      exampleAmount: 32,
    },
    {
      step: '2',
      Icon: Scissors,
      title: 'Stylist hands-on minutes',
      body: 'Monthly pay is divided into realistic working minutes (calibrated for idle time). Hands-on minutes pay the stylist directly.',
      exampleLabel: 'Example (35 active min)',
      exampleAmount: 105,
    },
    {
      step: '3',
      Icon: Building2,
      title: 'Full chair overhead',
      body: 'Rent, electricity, AC, housekeeping, and software run for the whole appointment duration — including processing wait time.',
      exampleLabel: 'Example (35 chair min)',
      exampleAmount: 62,
    },
    {
      step: '4',
      Icon: TrendingUp,
      title: 'Protected net margin',
      body: 'The three costs add up to your break-even floor. Your menu price covers that floor plus commission so your target profit stays intact.',
      exampleLabel: 'Recommended menu price (at floor)',
      exampleAmount: 400,
    },
  ];

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="How service pricing works"
      subtitle="Every price is built from four transparent building blocks"
      icon={BookOpen}
      size="lg"
      footer={
        <div className="flex justify-end">
          <Button variant="primary" onClick={onClose}>
            Got it
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="pro-panel p-4 text-sm text-[var(--text-secondary)] leading-relaxed">
          <span className="font-medium text-[var(--text-primary)]">Plain-English summary: </span>
          Before setting a menu price, Salon Studio Pro adds what products cost, what the stylist costs for active work, and what the chair costs in rent and bills. Then it checks that discounts and commissions never wipe out your profit.
        </div>

        <div className="space-y-3">
          {pillars.map(({ step, Icon, title, body, exampleLabel, exampleAmount }) => (
            <div
              key={step}
              className="pro-panel p-4 flex items-start gap-3.5"
            >
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface-3)] border border-[var(--border-subtle)] flex items-center justify-center text-xs font-mono font-semibold text-[var(--text-primary)] shrink-0">
                {step}
              </div>
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-[var(--text-secondary)] shrink-0" strokeWidth={1.5} />
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
                </div>
                <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  {body}
                </p>
                <div className="text-xs text-[var(--text-muted)] pt-0.5 flex items-center gap-2">
                  <span>{exampleLabel}:</span>
                  <MoneyText value={exampleAmount} currency={currency} className="font-semibold" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="pro-panel p-4 space-y-3">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Margin status badges used across the app
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="p-3 rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] space-y-1.5">
              <StatusBadge tone="healthy" label="Healthy" />
              <p className="text-xs text-[var(--text-secondary)]">Meets or beats your target profit margin.</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] space-y-1.5">
              <StatusBadge tone="warning" label="Tight" />
              <p className="text-xs text-[var(--text-secondary)]">Profitable, but a big discount can turn it red.</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] space-y-1.5">
              <StatusBadge tone="loss" label="Losing money" />
              <p className="text-xs text-[var(--text-secondary)]">Price is below delivery cost — raise it or cut cost.</p>
            </div>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
