import cors from "cors";
import express, { type Express, type Request, type Response } from "express";

import type { SwapiDataset } from "@demo/shared";

import { loadDataset } from "./dataset.js";

/**
 * Build the Express app around an already-loaded dataset.
 * Keeping the dataset injectable makes the app trivial to test.
 */
export function createApp(dataset: SwapiDataset): Express {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", generatedAt: dataset.generatedAt, source: dataset.source });
  });

  app.get("/api/characters", (_req: Request, res: Response) => {
    res.json(dataset.characters);
  });

  app.get("/api/characters/:id", (req: Request, res: Response) => {
    const character = dataset.characters.find((entry) => entry.id === req.params.id);
    if (!character) {
      res.status(404).json({ error: `Unknown character id: ${req.params.id}` });
      return;
    }
    res.json(character);
  });

  app.get("/api/planets", (_req: Request, res: Response) => {
    res.json(dataset.planets);
  });

  app.get("/api/stats", (_req: Request, res: Response) => {
    res.json(dataset.stats);
  });

  app.get("/api/dataset", (_req: Request, res: Response) => {
    res.json(dataset);
  });

  return app;
}

/** Convenience for the server entrypoint: load data then build the app. */
export async function createAppFromDisk(): Promise<Express> {
  const dataset = await loadDataset();
  return createApp(dataset);
}
