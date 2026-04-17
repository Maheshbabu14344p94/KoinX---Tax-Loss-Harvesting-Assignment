export interface GainBucket {
  balance: number;
  gain: number;
}

export interface Holding {
  id: string;
  coin: string;
  coinName: string;
  logo: string;
  currentPrice: number;
  totalHolding: number;
  averageBuyPrice: number;
  stcg: GainBucket;
  ltcg: GainBucket;
}

export interface CapitalGainPeriod {
  profits: number;
  losses: number;
}

export interface CapitalGains {
  stcg: CapitalGainPeriod;
  ltcg: CapitalGainPeriod;
}

export interface CapitalGainsResponse {
  capitalGains: CapitalGains;
}

export interface HoldingApiItem extends Omit<Holding, 'id'> {}
