import cors from "cors";
import express from "express";
import { connectDB, isMongoConnected } from "./config/db.js";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import { requestLogger } from "./middleware/loggerMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import inquiryRoutes from "./routes/inquiryRoutes.js";
import instagramRoutes from "./routes/instagramRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import rateRoutes from "./routes/rateRoutes.js";
import storeRoutes from "./routes/storeRoutes.js";
import { ensureSeededData } from "./utils/repository.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(requestLogger);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    brand: "Lilu Zevar Mahal",
    city: "Dadri",
    database: isMongoConnected() ? "mongodb" : "json-fallback",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/store", storeRoutes);
app.use("/api/rates", rateRoutes);
app.use("/api/products", productRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/instagram", instagramRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function bootstrap() {
  await connectDB();
  await ensureSeededData();
  app.listen(env.PORT, () => {
    console.log(`Lilu Zevar Mahal MVC Backend listening at http://localhost:${env.PORT}`);
  });
}

bootstrap();
