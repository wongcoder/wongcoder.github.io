export type Car = {
  readonly vin: string;
  readonly make: string;
  readonly model: string;
  readonly year: number;
  readonly price: number;
};

export const MOCK_VEHICLES: Car[] = [
  { vin: '1HGBH41JXMN109186', make: 'Toyota', model: 'Camry', year: 2022, price: 24990 },
  { vin: '2HGFC2F59MH501234', make: 'Honda', model: 'Civic', year: 2023, price: 23500 },
  { vin: '5YJ3E1EA1NF123456', make: 'Tesla', model: 'Model 3', year: 2023, price: 32990 },
  { vin: '1FA6P8CF0H5301122', make: 'Ford', model: 'Mustang', year: 2021, price: 28990 },
  { vin: '4T1B11HK5JU123789', make: 'Toyota', model: 'Corolla', year: 2021, price: 19990 },
];
