import app from "./app";
import { logger } from "./lib/logger";
import { seedServiceAccount } from "./lib/identities";
import { seedApplicationSettings } from "./lib/application-settings";
import { seedInitialLegalDocuments } from "./lib/legal-seed";
import { startStuckComparisonSweeper, sweepStuckComparisons } from "./lib/stuck-comparisons";
import { verifyRuntimeDatabaseRole } from "@workspace/db";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

await verifyRuntimeDatabaseRole();
await seedServiceAccount();
await seedApplicationSettings();
await seedInitialLegalDocuments();
await sweepStuckComparisons();
startStuckComparisonSweeper();

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
