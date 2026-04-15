<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * LoginModel — Autenticación de admin y repartidores.
 *
 * SEGURIDAD:
 * - Usa query bindings (no concatenación) → previene SQL Injection.
 * - Usa password_verify() para contraseñas hasheadas con password_hash().
 *
 * MIGRACIÓN DE CONTRASEÑAS:
 * Si tus contraseñas actuales están en texto plano, ejecuta el script
 * de migración una sola vez para hashearlas (ver README).
 */
class LoginModel extends Model
{
    protected $table      = 'usuarios';
    protected $primaryKey = 'id_user';

    /**
     * Verifica email y contraseña.
     *
     * @param string $email
     * @param string $password Contraseña en texto plano enviada por el formulario
     * @return object|string Objeto usuario o 'empty'
     */
    public function login(string $email, string $password)
    {
        $db    = \Config\Database::connect();
        // Query binding previene SQL injection
        $query = $db->query(
            'SELECT * FROM usuarios WHERE email = ? LIMIT 1',
            [$email]
        );

        if ($query->getNumRows() === 0) {
            return 'empty';
        }

        $user = $query->getRow();

        // ── Compatibilidad temporal: texto plano (PRIMERO) ──
        // Verificar primero si la contraseña es texto plano
        if ($user->contraseña === $password) {
            // Auto-migrar: hashear automáticamente
            $db->query(
                'UPDATE usuarios SET contraseña = ? WHERE id_user = ?',
                [password_hash($password, PASSWORD_DEFAULT), $user->id_user]
            );
            return $user;
        }

        // ── Verificar contraseña hasheada ──────────────────────────────────
        // Si las contraseñas ya están hasheadas con password_hash():
        if (password_verify($password, $user->contraseña)) {
            return $user;
        }

        return 'empty';
    }
}
