// search.config.ts
export const SEARCH_CONFIG = {
  customers: {
    data: 'customers',  // reference dataset name
    keys: ['id', 'name', 'email']
  },
  vendors: {
    data: 'vendors',
    keys: ['id', 'vendorName', 'city']
  },
  purchaseOrders: {
    data: 'purchaseOrders',
    keys: ['poNumber', 'vendor', 'amount']
  },
  salesOrders: {
    data: 'salesOrders',
    keys: ['soNumber', 'customer', 'amount']
  }
};
