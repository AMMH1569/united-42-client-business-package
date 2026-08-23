export const settings = {
  storeName: "UNITED 42",
  currency: {
    code: "MMK",
    symbol: "Ks",
    format: "en-MM",
  },
  contact: {
    phone: "+95 9 123 456 789",
    email: "info@united42.com",
    address: "No. 42, Pyay Road, Yangon, Myanmar",
  },
  paymentMethods: [
    { id: "cod", name: "Cash on Delivery" },
    { id: "kbzpay", name: "KBZPay" },
    { id: "ayapay", name: "AYAPay" },
  ],
  deliveryMethods: [
    { id: "standard", name: "Standard Delivery (2-3 days)", price: 3000 },
    { id: "express", name: "Express Delivery (Next day)", price: 5000 },
  ],
};
