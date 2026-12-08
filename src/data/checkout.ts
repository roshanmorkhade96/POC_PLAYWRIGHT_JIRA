export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const customer: CustomerInfo = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  postalCode: '10115',
};

export const annaSchmidt: CustomerInfo = {
  firstName: 'Anna',
  lastName: 'Schmidt',
  postalCode: '10115',
};
