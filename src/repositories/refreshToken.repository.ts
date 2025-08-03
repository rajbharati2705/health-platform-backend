import { pool } from "../db/index";

export const createRefreshToken = async (
  userId: number,
  token: string,
  ip: string,
  userAgent: string
) => {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  await pool.query(
    `INSERT INTO refresh_tokens (user_id, token, ip_address, user_agent, expires_at) 
     VALUES (?, ?, ?, ?, ?)`,
    [userId, token, ip, userAgent, expiresAt]
  );
};
