import { MercadoPagoConfig, Preference } from 'mercadopago';
const mp = new MercadoPagoConfig({ accessToken: 'APP_USR-6130731893131115-032900-bc73f68ddd4ee257979c4f21cbb0d8a0-3298972052' });
const preference = new Preference(mp);
preference.create({
  body: {
    items: [{ id: '1', title: 'Test', quantity: 1, unit_price: 100 }],
    back_urls: { success: 'http://localhost:3000/exitoso' },
    auto_return: 'approved'
  }
}).then(console.log).catch(console.error);
