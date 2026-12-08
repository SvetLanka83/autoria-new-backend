import { Currency } from '../enums/currency.enum';

interface ExchangeRatesResult {
  base: Currency;
  date: Date;
  source: string;
  rates: Record<Currency, number>;
}

interface PrivatBankRate {
  ccy: string;
  base_ccy: string;
  buy: string;
  sale: string;
}

// Cache exchange rates for 24 hours.
const CACHE_DURATION = 24 * 60 * 60 * 1000;

// Timeout for external API requests.
const REQUEST_TIMEOUT = 5000;

// Test exchange rates used when PrivatBank is unavailable.
const FALLBACK_RATES: Record<Currency, number> = {
  [Currency.UAH]: 1,
  [Currency.USD]: 42,
  [Currency.EUR]: 45,
};

class ExchangeRateService {
  private cachedRates: ExchangeRatesResult | null = null;

  public async getRates(): Promise<ExchangeRatesResult> {
    if (
      this.cachedRates &&
      Date.now() - this.cachedRates.date.getTime() < CACHE_DURATION
    ) {
      return this.cachedRates;
    }

    try {
      const response = await fetch(
        'https://api.privatbank.ua/p24api/pubinfo?exchange&coursid=5',
        {
          signal: AbortSignal.timeout(REQUEST_TIMEOUT),
        },
      );

      if (!response.ok) {
        throw new Error('Failed to fetch exchange rates from PrivatBank');
      }

      const data = (await response.json()) as PrivatBankRate[];

      const usd = data.find(
        (item) => item.ccy === 'USD' && item.base_ccy === 'UAH',
      );

      const eur = data.find(
        (item) => item.ccy === 'EUR' && item.base_ccy === 'UAH',
      );

      if (!usd || !eur) {
        throw new Error('USD or EUR exchange rate is missing');
      }

      // Use the bank's selling rates for price conversion.
      const usdRate = Number(usd.sale);
      const eurRate = Number(eur.sale);

      if (
        !Number.isFinite(usdRate) ||
        !Number.isFinite(eurRate) ||
        usdRate <= 0 ||
        eurRate <= 0
      ) {
        throw new Error('Invalid exchange rates received from PrivatBank');
      }

      this.cachedRates = {
        base: Currency.UAH,
        date: new Date(),
        source: 'PRIVATBANK_API',
        rates: {
          [Currency.UAH]: 1,
          [Currency.USD]: usdRate,
          [Currency.EUR]: eurRate,
        },
      };

      return this.cachedRates;
    } catch (error) {
      console.warn('PrivatBank API is unavailable:', error);

      // Use the last available rates if the bank API is unavailable.
      if (this.cachedRates) {
        return {
          ...this.cachedRates,
          source: 'PRIVATBANK_CACHE',
        };
      }

      // Use test rates when no cached rates are available.
      return {
        base: Currency.UAH,
        date: new Date(),
        source: 'FALLBACK_TEST_RATES',
        rates: { ...FALLBACK_RATES },
      };
    }
  }

  public convert(
    amount: number,
    from: Currency,
    to: Currency,
    rates: Record<Currency, number>,
  ): number {
    if (from === to) {
      return amount;
    }

    // Use UAH as the base currency for all conversions.
    const amountInUAH = amount * rates[from];

    return amountInUAH / rates[to];
  }
}

export const exchangeRateService = new ExchangeRateService();
