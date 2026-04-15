<div class="row">
    <div class="col-12">
        <div class="mb-3">
            <h1 class="font-weight-bold">Usuarios</h1>
            <div class="text-zero top-right-button-container">
                <button type="button" class="btn btn-primary btn-lg top-right-button mr-1" data-toggle="modal" data-target="#modalAddUser">
                    <i class="simple-icon-user-follow"></i> NUEVO USUARIO
                </button>
            </div>
            <nav class="breadcrumb-container d-none d-sm-block d-lg-inline-block" aria-label="breadcrumb">
                <ol class="breadcrumb pt-0">
                    <li class="breadcrumb-item"><a href="<?= base_url('admin') ?>">Dashboard</a></li>
                    <li class="breadcrumb-item active" aria-current="page">Usuarios</li>
                </ol>
            </nav>
        </div>
        <div class="separator mb-5"></div>
    </div>
</div>

<div class="row mb-4">
    <div class="col-12">
        <div class="card">
            <div class="card-body">
                <table class="table table-hover" id="tbListUsers" width="100%">
                    <thead>
                        <tr>
                            <th scope="col">Nombre</th>
                            <th scope="col">Ap. Paterno</th>
                            <th scope="col">Ap. Materno</th>
                            <th scope="col">E-mail</th>
                            <th scope="col">Teléfono</th>
                            <th scope="col">Password</th>
                            <th scope="col">Tipo User</th>
                            <th scope="col">Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<div class="modal fade" id="modalAddUser" tabindex="-1" role="dialog" aria-labelledby="modalAddUserLabel" aria-hidden="true">
  <div class="modal-dialog modal-lg" role="document">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="modalAddUserLabel">Agregar Usuario</h5>
        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <form id="formAddUser">
          <div class="modal-body">
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Tipo:</label>
                <div class="col-sm-10">
                    <select class="form-control" name="typeUser" id="typeUser">
                        <option value="">---- SELECCIONA ----</option>
                        <option value="Administrador">Administrador</option>
                        <option value="Estandar">Estándar</option>
                        <option value="Chofer">Chofer</option>
                    </select>
                </div>
            </div> 
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Nombre:</label>
                <div class="col-sm-10">
                    <input type="text" name="nameUser" class="form-control" id="nameUser" placeholder="Ej: María">
                </div>
            </div>        
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Paterno:</label>
                <div class="col-sm-10">
                    <input type="text" name="firstName" class="form-control" id="firstName" placeholder="Ej: Gómez">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Materno:</label>
                <div class="col-sm-10">
                    <input type="text" name="lastName" class="form-control" id="lastName" placeholder="Ej: Vázquez">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Teléfono:</label>
                <div class="col-sm-10">
                    <input type="text" name="phoneUser" class="form-control" id="phoneUser" placeholder="Ej: 222345678">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">E-mail:</label>
                <div class="col-sm-10">
                    <input type="email" name="emailUser" class="form-control" id="emailUser" placeholder="Ej: maria@example.com">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Password:</label>
                <div class="col-sm-10">
                    <input type="password" name="passUser" class="form-control" id="passUser" placeholder="*****************">
                </div>
            </div>
          </div>
          <div class="modal-footer">      
            <button type="button" class="btn btn-outline-primary" data-dismiss="modal">Cancelar</button>
            <button type="submit" class="btn btn-primary">Registrar</button>
          </div>
      </form>
    </div>
  </div>
</div>

<div class="modal fade" id="modalUpdateUser" tabindex="-1" role="dialog" aria-labelledby="modalUpdateUserLabel" aria-hidden="true">
  <div class="modal-dialog modal-lg" role="document">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="modalUpdateUserLabel">Actualizar Usuario</h5>
        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <form id="formUpdateUser">
          <div class="modal-body">
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Tipo:</label>
                <input type="hidden" name="inpDniUser" id="inpDniUser">
                <div class="col-sm-10">
                    <select class="form-control" name="typeUserUpdate" id="typeUserUpdate">
                        <option value="">---- SELECCIONA ----</option>
                        <option value="Administrador">Administrador</option>
                        <option value="Estandar">Estándar</option>
                        <option value="Chofer">Chofer</option>
                    </select>
                </div>
            </div> 
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Nombre:</label>
                <div class="col-sm-10">
                    <input type="text" name="nameUserUpdate" class="form-control" id="nameUserUpdate" placeholder="Ej: María">
                </div>
            </div>        
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Paterno:</label>
                <div class="col-sm-10">
                    <input type="text" name="firstNameUpdate" class="form-control" id="firstNameUpdate" placeholder="Ej: Gómez">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Materno:</label>
                <div class="col-sm-10">
                    <input type="text" name="lastNameUpdate" class="form-control" id="lastNameUpdate" placeholder="Ej: Vázquez">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Teléfono:</label>
                <div class="col-sm-10">
                    <input type="text" name="phoneUserUpdate" class="form-control" id="phoneUserUpdate" placeholder="Ej: 222345678">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">E-mail:</label>
                <div class="col-sm-10">
                    <input type="email" name="emailUserUpdate" class="form-control" id="emailUserUpdate" placeholder="Ej: maria@example.com">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2 col-form-label">Password:</label>
                <div class="col-sm-10">
                    <div class="input-group">
                        <input type="password" name="passUserUpdate" class="form-control" id="passUserUpdate" placeholder="*****************">
                        <div class="input-group-append">
                            <button class="btn btn-secondary" type="button" id="btnPeviewPass"><i class="simple-icon-eye"></i></button>
                        </div>
                    </div>                  
                </div>
            </div>
          </div>
          <div class="modal-footer">      
            <button type="button" class="btn btn-outline-primary" data-dismiss="modal">Cancelar</button>
            <button type="submit" class="btn btn-primary">Actualizar</button>
          </div>
      </form>
    </div>
  </div>
</div>