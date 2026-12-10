import { listAllOrders } from '@/modules/orders/orders.service';
import { exportOrdersSchema } from '@/modules/orders/orders.schema';
import { ordersToCsv } from '@/modules/orders/orders.csv';
import { parseQuery, userRoute } from '@/server/http';

export const GET = userRoute(({ request, db }) => {
  const query = parseQuery(request, exportOrdersSchema);
  const csv = ordersToCsv(listAllOrders(db, query));
  return new Response(csv, {
    headers: {
      'Cache-Control': 'no-store',
      'Content-Disposition': 'attachment; filename="orders.csv"',
      'Content-Type': 'text/csv; charset=utf-8',
    },
  });
});
