import { app } from "./app.js";
import { prisma } from "./utils/prisma.js";
import dotenv from "dotenv";
dotenv.config();

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log("connected to database");
    const server = app.listen(process.env.PORT || 3888, () => {
      console.log(`Server running on http://localhost:${process.env.PORT}`);
    });
    const shutdown = async () => {
      console.log("Shutting down server...");
      await prisma.$disconnect();
      server.close(() => process.exit(0));
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to connect database", error);
    process.exit(1);
  }
};

startServer();
