import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { ENV } from "./env.js";

const adapter = new PrismaPg({
  connectionString: ENV.DB_URL,
});

const prisma = new PrismaClient({ adapter });

export default prisma;
