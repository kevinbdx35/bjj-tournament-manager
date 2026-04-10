/**
 * User Model
 */
import { query } from '../config/database.js';
import bcrypt from 'bcryptjs';

export class User {
  static async create({ email, password, role, first_name, last_name, date_of_birth, gender, phone }) {
    const password_hash = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO users (email, password_hash, role, first_name, last_name, date_of_birth, gender, phone)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, email, role, first_name, last_name, date_of_birth, gender, phone, created_at`,
      [email, password_hash, role, first_name, last_name, date_of_birth, gender, phone]
    );

    return result.rows[0];
  }

  static async findById(id) {
    const result = await query(
      'SELECT id, email, role, first_name, last_name, date_of_birth, gender, phone, is_active, created_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async findByEmail(email) {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  }

  static async findAll({ role, is_active, limit = 100, offset = 0 }) {
    let queryText = 'SELECT id, email, role, first_name, last_name, gender, is_active, created_at FROM users WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (role) {
      queryText += ` AND role = $${paramCount}`;
      params.push(role);
      paramCount++;
    }

    if (is_active !== undefined) {
      queryText += ` AND is_active = $${paramCount}`;
      params.push(is_active);
      paramCount++;
    }

    params.push(limit, offset);
    queryText += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;

    const result = await query(queryText, params);
    return result.rows;
  }

  static async update(id, updates) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(updates)) {
      if (['first_name', 'last_name', 'phone', 'gender', 'is_active'].includes(key)) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id);
    const queryText = `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING id, email, role, first_name, last_name, gender, phone, is_active`;

    const result = await query(queryText, values);
    return result.rows[0];
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static async delete(id) {
    const result = await query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
    return result.rows[0];
  }
}
