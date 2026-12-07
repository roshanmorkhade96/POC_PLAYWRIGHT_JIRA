/** Display names of the six products in the Swag Labs catalog. */
export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
  fleeceJacket: 'Sauce Labs Fleece Jacket',
  onesie: 'Sauce Labs Onesie',
  redTShirt: 'Test.allTheThings() T-Shirt (Red)',
} as const;

export interface Product {
  name: string;
  price: number;
}

/** The six products in the Swag Labs catalog, with their list prices. */
export const catalog: readonly Product[] = [
  { name: products.backpack, price: 29.99 },
  { name: products.bikeLight, price: 9.99 },
  { name: products.boltTShirt, price: 15.99 },
  { name: products.fleeceJacket, price: 49.99 },
  { name: products.onesie, price: 7.99 },
  { name: products.redTShirt, price: 15.99 },
];

/** `<option value>` of the product sort dropdown. */
export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/** Visible label for each sort option, in the order the dropdown lists them. */
export const sortLabels: Record<SortOption, string> = {
  az: 'Name (A to Z)',
  za: 'Name (Z to A)',
  lohi: 'Price (low to high)',
  hilo: 'Price (high to low)',
};

export const defaultSort: SortOption = 'az';

/** The two products that share a price: the tie case for the price sorts. */
export const tiedPrice = 15.99;
export const tiedProducts = [products.boltTShirt, products.redTShirt] as const;

/**
 * The exact order each sort option must produce, written out in full rather
 * than computed, so a test fails if the app's comparator changes.
 * For the price sorts, the two products tied at $15.99 are listed Bolt T-Shirt
 * first only because a list needs some order: specs must not assert which of the
 * two comes first, because the app documents no secondary sort rule.
 */
export const expectedOrder: Record<SortOption, readonly string[]> = {
  az: [
    products.backpack,
    products.bikeLight,
    products.boltTShirt,
    products.fleeceJacket,
    products.onesie,
    products.redTShirt,
  ],
  za: [
    products.redTShirt,
    products.onesie,
    products.fleeceJacket,
    products.boltTShirt,
    products.bikeLight,
    products.backpack,
  ],
  lohi: [
    products.onesie,
    products.bikeLight,
    products.boltTShirt,
    products.redTShirt,
    products.backpack,
    products.fleeceJacket,
  ],
  hilo: [
    products.fleeceJacket,
    products.backpack,
    products.boltTShirt,
    products.redTShirt,
    products.bikeLight,
    products.onesie,
  ],
};

/** The price list a given name order should show, looked up from the catalog. */
export function pricesFor(names: readonly string[]): number[] {
  return names.map((name) => {
    const product = catalog.find((p) => p.name === name);
    if (!product) throw new Error(`Unknown product: ${name}`);
    return product.price;
  });
}
