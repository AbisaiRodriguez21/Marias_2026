<?php

namespace App\Controllers\Frontend\Ruta;

use App\Controllers\BaseController;
use App\Models\Frontend\RutaModel;
use App\Models\Backend\CommonModel;

/**
 * Home — Vistas del repartidor.
 * Protegido por filtro 'authRuta'.
 */
class Home extends BaseController
{
    protected RutaModel   $rutaModel;
    protected CommonModel $commonModel;

    public function __construct()
    {
        $this->rutaModel   = new RutaModel();
        $this->commonModel = new CommonModel();
    }

    /** Dashboard del repartidor con su lista de entregas */
    public function index(): string
    {
        $id   = session()->get('dni');
        $data = [
            'data'            => $this->rutaModel->getRoad($id),
            'quantity'        => $this->rutaModel->mModels($id),
            'routeProdImages' => base_url('assets/img/modelos/'),
        ];

        $page = [
            'page'    => view('frontend/reparto/list', $data),
            'ruta'    => $this->rutaModel->dataRepartidor($id),
            'title'   => 'Lista ruta',
            'extraJS' => ['assets/js/main/ruta_list.js'],
        ];
        return view('frontend/reparto/dashboard', $page);
    }

    /** Mapa de la ruta */
    public function showMap(): string
    {
        $page = [
            'page'      => view('frontend/reparto/map'),
            'ruta'      => $this->rutaModel->dataRepartidor(session()->get('dni')),
            'title'     => 'Mapa de ruta',
            'mapApiKey' => $this->commonModel->getMapsApiKey(),
        ];
        return view('frontend/reparto/dashboard', $page);
    }

    /** Detalle de una entrega específica */
    public function description(string $identify): string
    {
        $data = [
            'dni'             => $identify,
            'description'     => $this->rutaModel->dataCustomer($identify),
            'quantity'        => $this->rutaModel->mQuantityModels($identify),
            'routeProdImages' => base_url('assets/img/modelos/'),
        ];

        $page = [
            'page'  => view('frontend/reparto/description', $data),
            'ruta'  => $this->rutaModel->dataRepartidor(session()->get('dni')),
            'title' => 'Descripción entrega',
        ];
        return view('frontend/reparto/dashboard', $page);
    }

    /** Mapa de la ubicación del cliente */
    public function showMapClient(): string
    {
        $data = [
            'location' => $this->request->getGet('location'),
            'ruta'     => $this->rutaModel->dataRepartidor(session()->get('dni')),
        ];

        $page = [
            'page'  => view('frontend/reparto/ubicacion', $data),
            'title' => 'Ubicación cliente',
        ];
        return view('frontend/reparto/dashboard', $page);
    }
}
