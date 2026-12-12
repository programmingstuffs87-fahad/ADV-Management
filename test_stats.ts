import { initDB, db } from './electron/main/db/index';
import { clients, invoices } from './electron/main/db/schema';
import { count, eq, sum } from 'drizzle-orm';

initDB();
console.log("Raw Drizzle count:", db.select({ value: count() }).from(clients).get());
console.log("Raw Drizzle sum:", db.select({ value: sum(invoices.amount) }).from(invoices).get());

import { clientRepository } from './electron/main/clients/client.repository';
clientRepository.getStats().then(stats => {
  console.log("Repository getStats:", stats);
}).catch(console.error);
