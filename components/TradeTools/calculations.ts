import Big from 'big.js';

export type Values = Record<string, string>;

export function numeric(value = '', kind: 'count' | 'days' | 'positive' | 'decimal' | 'money' = 'decimal') {
  const input = value.trim();
  if (!/^\d{0,12}(?:\.\d{1,8})?$/.test(input) || !input) return null;
  if ((kind === 'count' || kind === 'days') && !/^\d+$/.test(input)) return null;
  if (kind === 'money' && (input.split('.')[1]?.length ?? 0) > 4) return null;
  const number = new Big(input);
  return (kind === 'count' || kind === 'positive') && number.eq(0) ? null : number;
}

export const money = (value: Big) => value.toFixed(2, Big.roundHalfUp);
export const quantity = (value: Big) => value.round(4, Big.roundHalfUp).toString();

export function relabel(values: Values) {
  const units = numeric(values.units, 'count');
  const boxes = numeric(values.boxes, 'count');
  const unitRate = numeric(values.unitRate, 'money');
  const boxRate = numeric(values.boxRate, 'money');
  const inbound = numeric(values.inbound, 'money');
  const outbound = numeric(values.outbound, 'money');
  const extraFee = numeric(values.extraFee, 'money');
  const fees = [
    units && unitRate ? units.times(unitRate) : null,
    boxes && boxRate ? boxes.times(boxRate) : null,
    inbound,
    outbound,
    ...(values.extraName?.trim() || values.extraFee?.trim() ? [extraFee] : []),
  ].map((fee) => fee?.round(2, Big.roundHalfUp) ?? null);
  const total = fees.reduce<Big | null>((sum, fee) => fee ? (sum ?? new Big(0)).plus(fee) : sum, null);

  return {
    fees,
    total,
    complete: fees.every((fee) => fee !== null),
    perUnit: units && total && fees.every((fee) => fee !== null) ? total.div(units) : null,
  };
}

export function storage(values: Values) {
  const stock = numeric(values.stock, values.stockUnit === 'pallet' ? 'count' : 'positive');
  const days = numeric(values.days, 'days');
  const free = numeric(values.free, 'days');
  const rate = numeric(values.dailyRate, 'money');
  if (!days || !free) return { billable: null, total: null };
  const billable = days.gte(free) ? days.minus(free) : new Big(0);
  return { billable, total: stock && rate ? stock.times(rate).times(billable) : null };
}

export function shipment(rows: Values[], divisor: Big | null, method: string) {
  let volume = new Big(0);
  let weight = new Big(0);
  let volumetric = new Big(0);
  let byCarton = new Big(0);
  for (const row of rows) {
    const length = numeric(row.length, 'positive');
    const width = numeric(row.width, 'positive');
    const height = numeric(row.height, 'positive');
    const actual = numeric(row.weight, 'positive');
    const count = numeric(row.boxes, 'count');
    if (!length || !width || !height || !actual || !count) return null;
    const lengthFactor = row.dimensionUnit === 'in' ? '2.54' : '1';
    const cube = length.times(width).times(height).times(new Big(lengthFactor).pow(3));
    const kg = row.weightUnit === 'lb' ? actual.times('0.45359237') : actual;
    volume = volume.plus(cube.times(count).div(1000000));
    weight = weight.plus(kg.times(count));
    if (divisor) {
      const dimensional = cube.div(divisor);
      volumetric = volumetric.plus(dimensional.times(count));
      byCarton = byCarton.plus((dimensional.gt(kg) ? dimensional : kg).times(count));
    }
  }
  return {
    volume,
    weight,
    volumetric: divisor ? volumetric : null,
    chargeable: divisor && method ? (method === 'carton' ? byCarton : (volumetric.gt(weight) ? volumetric : weight)) : null,
  };
}

export function convert(value: Big, unit: string) {
  switch (unit) {
    case 'in': return { value: value.times('2.54'), unit: 'cm' };
    case 'cm': return { value: value.div('2.54'), unit: 'in' };
    case 'lb': return { value: value.times('0.45359237'), unit: 'kg' };
    default: return { value: value.div('0.45359237'), unit: 'lb' };
  }
}
