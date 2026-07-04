import { createAppFromDisk } from "./app.js";

const PORT = Number(process.env.PORT ?? 4000);

async function main(): Promise<void> {
  const app = await createAppFromDisk();
  app.listen(PORT, () => {
    console.log(`[api] listening on http://localhost:${PORT}`);
    console.log(`[api] try http://localhost:${PORT}/api/stats`);
  });
}

main().catch((error) => {
  console.error("[api] failed to start:", error);
  process.exit(1);
});
