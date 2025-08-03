export class TokenRepository {
  async saveRefreshToken(connection: any, token: {
    user_id: number,
    token: string,
    user_agent: string,
    ip_address: string,
    expires_at: Date,
  }) {
    await connection.execute(
      `INSERT INTO refresh_tokens (user_id, token, user_agent, ip_address, expires_at) VALUES (?, ?, ?, ?, ?)`,
      [token.user_id, token.token, token.user_agent, token.ip_address, token.expires_at]
    );
  }

  async findValidToken(connection: any,token: string) {
    const [rows] = await connection.execute(
      `SELECT * FROM refresh_tokens WHERE token = ? AND expires_at > NOW()`,
      [token]
    );
    return (rows as any[])[0] || null;
  }

  async revokeToken(connection: any,token: string) {
    await connection.execute(`DELETE FROM refresh_tokens WHERE token = ?`, [token]);
  }
}
