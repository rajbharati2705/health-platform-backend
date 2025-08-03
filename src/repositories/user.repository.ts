import { UserRole } from "../constants/roles";

// repositories/user.repository.ts
export class UserRepository {
  async createUser(
    connection: any,
    user: {
      organization_id: number;
      name: string;
      email: string;
      password_hash: string;
      role: UserRole;
    }
  ) {
    const [result] = await connection.execute(
      `INSERT INTO users (organization_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
      [
        user.organization_id,
        user.name,
        user.email,
        user.password_hash,
        UserRole.ADMIN,
      ]
    );
    return (result as any).insertId;
  }

  async getUserByEmail(connection: any, email: string) {
    const [rows]: any = await connection.execute(
      `SELECT * FROM users WHERE email = ? AND is_active = 1`,
      [email]
    );
    return rows[0]; // return single user or undefined
  }
  async findById(conn: any, user_id: number) {
    const connection = conn;
    const [rows] = await connection.execute(
      `SELECT id, name, email, role, organization_id FROM users WHERE id = ?`,
      [user_id]
    );
    return (rows as any[])[0] || null;
  }
}
