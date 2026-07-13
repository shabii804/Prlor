"use client";

import { motion } from "framer-motion";
import { Crown, Gift, Sparkles, Check } from "lucide-react";
import { loyaltyTiers, membershipPlans } from "@/lib/salon-data";
import { useUI } from "@/lib/ui-store";
import { Reveal } from "./reveal";
import { TiltCard } from "./tilt-card";

export function LoyaltyMembershipSection() {
  const { openCustomer, openBooking } = useUI();

  return (
    <>
      {/* Loyalty tiers */}
      <section id="loyalty" className="relative py-20 md:py-32 bg-marble overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <Reveal className="text-center mb-14">
            <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--rose-gold)] uppercase">
              Rewarding Your Loyalty
            </span>
            <h2 className="font-display text-4xl md:text-6xl font-bold mt-2 text-[var(--deep-plum)]">
              The <span className="text-gradient-gold">Loyalty Club</span>
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-[var(--deep-plum)]/70 text-base md:text-lg">
              Every booking earns points. Climb tiers from Bronze to Diamond and unlock exclusive rewards.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loyaltyTiers.map((tier, i) => (
              <Reveal key={tier.name} delay={i * 100}>
                <TiltCard className="h-full" maxTilt={6}>
                  <div
                    className="relative h-full rounded-3xl p-6 text-center overflow-hidden border-2 transition-shadow"
                    style={{
                      borderColor: tier.color + "60",
                      background: `linear-gradient(180deg, ${tier.color}12, white)`,
                    }}
                  >
                    <div
                      className="absolute -top-10 -right-10 h-32 w-32 rounded-full blur-2xl opacity-40"
                      style={{ background: tier.color }}
                    />
                    <div className="relative">
                      <div className="text-5xl mb-3">{tier.icon}</div>
                      <h3
                        className="font-display text-2xl font-bold mb-1"
                        style={{ color: tier.color }}
                      >
                        {tier.name}
                      </h3>
                      <div className="text-xs text-[var(--deep-plum)]/60 mb-5">
                        {tier.minPoints.toLocaleString()}+ points
                      </div>
                      <ul className="space-y-2.5 text-left">
                        {tier.perks.map((perk) => (
                          <li key={perk} className="flex items-start gap-2 text-xs text-[var(--deep-plum)]/80">
                            <Check className="h-3.5 w-3.5 mt-0.5 shrink-0" style={{ color: tier.color }} />
                            {perk}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>

          <Reveal className="text-center mt-10" delay={200}>
            <button
              onClick={openCustomer}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--deep-plum)] text-cream px-6 py-3 text-sm font-semibold hover:bg-[var(--rose-gold)] transition-colors"
            >
              <Gift className="h-4 w-4" /> View My Loyalty Status
            </button>
          </Reveal>
        </div>
      </section>

      {/* Membership plans */}
      <section id="membership" className="relative py-20 md:py-28 bg-gradient-to-b from-[var(--cream)] via-white to-[var(--cream)] overflow-hidden">
        <div className="pointer-events-none absolute top-20 right-10 h-72 w-72 rounded-full bg-[var(--soft-pink)]/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-20 left-10 h-72 w-72 rounded-full bg-[var(--gold)]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 md:px-8">
          <Reveal className="text-center mb-14">
            <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--rose-gold)] uppercase">
              Join the Inner Circle
            </span>
            <h2 className="font-display text-4xl md:text-6xl font-bold mt-2 text-[var(--deep-plum)]">
              Membership <span className="text-gradient-gold">Plans</span>
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-[var(--deep-plum)]/70 text-base md:text-lg leading-relaxed">
              For our regulars — exclusive perks, priority booking, and VIP treatment all year round.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
            {membershipPlans.map((plan, i) => (
              <Reveal key={plan.id} delay={i * 120}>
                <motion.div
                  whileHover={{ y: -10 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  className={`relative h-full rounded-3xl p-1 overflow-hidden ${
                    plan.popular
                      ? "bg-gradient-to-br from-[var(--gold)] to-[var(--rose-gold)] shadow-gold-glow"
                      : "bg-[var(--gold)]/30"
                  }`}
                >
                  <div className="relative h-full rounded-[22px] bg-white p-6 md:p-8 flex flex-col">
                    {plan.popular && (
                      <div className="absolute -top-px left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-b-xl bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                        <Crown className="h-3 w-3" /> Most Popular
                      </div>
                    )}

                    <div className="mt-4 mb-2 flex items-center justify-center">
                      <Sparkles className="h-6 w-6" style={{ color: plan.color }} />
                    </div>
                    <h3 className="font-display text-xl font-bold text-center text-[var(--deep-plum)]">{plan.name}</h3>

                    <div className="mt-4 text-center">
                      <div className="font-display text-4xl font-bold text-gradient-gold">
                        Rs {plan.price.toLocaleString()}
                      </div>
                      <div className="text-xs text-[var(--deep-plum)]/60 mt-1">{plan.period}</div>
                    </div>

                    <ul className="mt-6 flex-1 space-y-3">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-[var(--deep-plum)]/80">
                          <Check className="h-4 w-4 mt-0.5 shrink-0" style={{ color: plan.color }} />
                          {f}
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => openBooking()}
                      className={`mt-8 w-full rounded-full px-6 py-3.5 text-sm font-semibold transition-all ${
                        plan.popular
                          ? "bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white hover:scale-105"
                          : "bg-[var(--deep-plum)] text-cream hover:bg-[var(--rose-gold)]"
                      }`}
                    >
                      Join Now
                    </button>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
