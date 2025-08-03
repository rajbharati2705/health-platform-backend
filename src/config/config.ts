import dotenv from "dotenv";
dotenv.config();

export const config = {
  db: {
    host: process.env.DB_HOST!,
    user: process.env.DB_USER!,
    password: process.env.DB_PASS!,
    database: process.env.DB_NAME!,
  },
  redis: {
    host: process.env.REDIS_HOST!,
    port: Number(process.env.REDIS_PORT!),
  },
  kafka: {
    brokers: [process.env.KAFKA_BROKER!],
  },
  jwtSecret: {
    jwt_secret: process.env.JWT_SECRET!,
    jwt_refresh_token: process.env.JWT_REFRESH_SECRET!,
  },
};
