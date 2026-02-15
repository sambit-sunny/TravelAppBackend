import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

type Destination = {
  id: number;
  title: string;
  package_plan: string;
  price_per_person: number;
  imageUrl: string;
};

const app = express();
app.use(cors());
app.use(express.json());

const DATA_PATH = path.join(process.cwd(), "data", "destinations.json");

function loadDestinations(): Destination[] {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as Destination[];
}

// Health check
app.get("/health", (_req, res) => res.json({ ok: true }));

// Optional: get all (with limit)
app.get("/destinations", (req, res) => {
  const limit = Number(req.query.limit ?? 1000);
  const destinations = loadDestinations().slice(0, limit);
  res.json(destinations);
});

// Popular (simple: first N; you can change sorting later)
app.get("/destinations/popular", (req, res) => {
  const limit = Number(req.query.limit ?? 10);
  const destinations = loadDestinations().slice(0, limit);
  res.json(destinations);
});

// Search (reliable, case-insensitive, searches title + package_plan)
app.get("/destinations/search", (req, res) => {
  const q = String(req.query.q ?? "").trim().toLowerCase();
  const limit = Number(req.query.limit ?? 50);

  if (!q) return res.json([]);

  const destinations = loadDestinations();

  const results = destinations
    .filter((d) => {
      const haystack = `${d.title} ${d.package_plan}`.toLowerCase();
      return haystack.includes(q);
    })
    .slice(0, limit);

  res.json(results);
});

// Optional: get by id
app.get("/destinations/:id", (req, res) => {
  const id = Number(req.params.id);
  const destination = loadDestinations().find((d) => d.id === id);
  if (!destination) return res.status(404).json({ message: "Not found" });
  res.json(destination);
});

const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => {
  console.log(`✅ Travel API running at http://localhost:${PORT}`);
});
