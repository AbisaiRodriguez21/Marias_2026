<?php

namespace App\Controllers\Frontend\Ruta;

use App\Controllers\BaseController;
use App\Models\Frontend\RutaModel;

/**
 * Action — API AJAX del repartidor.
 */
class Action extends BaseController
{
    protected RutaModel $rutaModel;
    protected string    $fecha;

    public function __construct()
    {
        $this->rutaModel = new RutaModel();
        $this->fecha     = date('Y-m-d H:i:s');
    }

    /** Lista de entregas en formato JSON */
    public function getRoad()
    {
        $data = $this->rutaModel->getRoad(session()->get('dni'));
        return $this->response->setJSON($data);
    }

    /** Lista de entregas con coordenadas parseadas */
    public function getRoad2()
    {
        $data = $this->rutaModel->getRoad(session()->get('dni'));

        foreach ($data as &$item) {
            $coords = explode(',', $item['geolocalizacion'] ?? ',');
            $item['location'] = [
                'lat' => $coords[0] ?? '',
                'lng' => $coords[1] ?? '',
            ];
        }
        unset($item);

        return $this->response->setJSON($data);
    }

    /** Subir foto de evidencia de entrega */
    public function loadPicture()
    {
        $file = $this->request->getFile('evidencia');

        if (! $file || ! $file->isValid() || $file->hasMoved()) {
            return $this->response->setJSON(['error' => 'Archivo inválido']);
        }

        $ext     = $file->getExtension();
        $allowed = ['jpg', 'jpeg', 'png'];

        if (! in_array(strtolower($ext), $allowed)) {
            return $this->response->setJSON(['error' => 'Tipo de archivo no permitido']);
        }

        $newName = $file->getRandomName();
        $file->move(FCPATH . 'assets/img/evidencia/', $newName);

        $data = [
            'picture'    => $newName,
            'noOrder'    => $this->request->getPost('numberOrder'),
            'idChofer'   => session()->get('dni'),
            'dateUpload' => $this->fecha,
        ];

        $response = $this->rutaModel->uploadEvidencia($data);
        $msg      = $response ? ['status' => 'success'] : ['status' => 'error'];

        return $this->response->setJSON($msg);
    }

    /** Marcar producto como entregado */
    public function validateProductGive()
    {
        $orden  = $this->request->getPost('numberOrder');
        $action = $this->rutaModel->mValidateProductGive($orden);
        $msg    = $action ? ['status' => 'success'] : ['status' => 'error'];

        return $this->response->setJSON($msg);
    }
}
