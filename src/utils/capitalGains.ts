import type { CapitalGains, CapitalGainPeriod, Holding } from '../types';

export interface GainsSummary {
  netStcg: number;
  netLtcg: number;
  realized: number;
}

const clonePeriod = (period: CapitalGainPeriod): CapitalGainPeriod => ({
  profits: period.profits,
  losses: period.losses,
});

const applyGain = (period: CapitalGainPeriod, gain: number): CapitalGainPeriod => {
  if (gain >= 0) {
    return {
      ...period,
      profits: period.profits + gain,
    };
  }

  return {
    ...period,
    losses: period.losses + Math.abs(gain),
  };
};

export const computePostHarvestGains = (
  baseGains: CapitalGains,
  holdings: Holding[],
  selectedHoldingIds: Set<string>,
): CapitalGains => {
  let stcg = clonePeriod(baseGains.stcg);
  let ltcg = clonePeriod(baseGains.ltcg);

  for (const holding of holdings) {
    if (!selectedHoldingIds.has(holding.id)) {
      continue;
    }

    stcg = applyGain(stcg, holding.stcg.gain);
    ltcg = applyGain(ltcg, holding.ltcg.gain);
  }

  return { stcg, ltcg };
};

export const summarizeGains = (gains: CapitalGains): GainsSummary => {
  const netStcg = gains.stcg.profits - gains.stcg.losses;
  const netLtcg = gains.ltcg.profits - gains.ltcg.losses;

  return {
    netStcg,
    netLtcg,
    realized: netStcg + netLtcg,
  };
};
