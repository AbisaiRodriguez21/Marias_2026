<?php

namespace App\Models\Backend;

use CodeIgniter\Model;

/**
 * CommonModel — Datos compartidos del backend.
 * SEGURIDAD: La llave de Google Maps viene de .env
 */
class CommonModel extends Model
{
    /**
     * Retorna la llave de Google Maps desde .env
     * Variable: GOOGLE_MAPS_API_KEY=AIza...
     */
    public function getMapsApiKey(): string
    {
        return env('GOOGLE_MAPS_API_KEY', '');
    }
}
