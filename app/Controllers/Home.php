<?php

namespace App\Controllers;

use App\Controllers\BaseController;
use App\Models\LoginModel;

/**
 * Home — Punto de entrada de la aplicación.
 * Maneja la vista principal del cliente y el login de admin/repartidor.
 */
class Home extends BaseController
{
    protected LoginModel $loginModel;

    public function __construct()
    {
        // En CI4 el constructor no llama a parent::__construct() directamente;
        // se usa initController() o se deja que CI4 maneje la inyección.
        $this->loginModel = new LoginModel();
    }

    /** Página principal → vista del cliente */
    public function index(): string
    {
        return view('frontend/customer/home');
    }

    /** Vista de login del administrador */
    public function login(): string
    {
        return view('backend/Login');
    }

    /** Vista de login del repartidor */
    public function ruta(): string
    {
        return view('frontend/reparto/login');
    }

    /**
     * Procesa el login (admin / estándar / chofer).
     * SEGURIDAD: Usa password_verify() para contraseñas hasheadas.
     */
    public function access()
    {
        $email    = $this->request->getPost('mailAdmin');
        $password = $this->request->getPost('passwordAdmin');

        $response = $this->loginModel->login($email, $password);

        if ($response === 'empty') {
            return $this->response->setJSON('empty');
        }

        $config = [
            'type'  => $response->tipo_usuario,
            'name'  => $response->nombre,
            'email' => $response->email,
            'dni'   => $response->id_user,
        ];

        switch ($response->tipo_usuario) {
            case 'Administrador':
                $config['logged_admin']   = true;
                break;
            case 'Estandar':
                $config['logged_standar'] = true;
                break;
            case 'Chofer':
                $config['logged_ruta']    = true;
                break;
        }

        session()->set($config);
        return $this->response->setJSON($config);
    }

    /** Logout del administrador */
    public function logoutAdmin()
    {
        session()->remove('logged_admin');
        return $this->response->setJSON(['status' => 'success']);
    }

    /** Logout del repartidor */
    public function logoutReparto()
    {
        session()->remove('logged_ruta');
        return $this->response->setJSON('success');
    }
}
