import CheckoutDemo from './simulacao';

export const metadata = { title: 'Checkout demonstrativo | Feira UESB' };

export default async function CheckoutPage({ searchParams }) {
  const { total } = await searchParams;
  const amount = typeof total === 'string' && /^\d{1,8}\.\d{2}$/.test(total) ? Number(total) : 16;
  return <CheckoutDemo amount={amount} />;
}
