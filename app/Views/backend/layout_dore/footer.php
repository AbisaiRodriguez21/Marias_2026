<footer class="page-footer">
    <div class="footer-content">
        <div class="container-fluid">
            <div class="row">
                <div class="col-12 col-sm-6">
                    <p class="mb-0 text-muted">Marias 2026</p>
                </div>
            </div>
        </div>
    </div>
</footer>

<!-- ============================================================
     SCRIPTS DE DORE (UI shell)
     jQuery primero, luego Bootstrap, PerfectScrollbar y dore.script.js
     que es quien quita la clase show-spinner del body.
     ============================================================ -->
<script src="<?= base_url('assets/dore/js/vendor/jquery-3.3.1.min.js') ?>"></script>
<script src="<?= base_url('assets/dore/js/vendor/bootstrap.bundle.min.js') ?>"></script>
<script src="<?= base_url('assets/dore/js/vendor/perfect-scrollbar.min.js') ?>"></script>
<script src="<?= base_url('assets/dore/js/dore.script.js') ?>"></script>
<script src="<?= base_url('assets/dore/js/scripts.single.theme.js') ?>"></script>

<!-- Fallback: si dore.script.js tarda o falla, quitamos el spinner a los 4 s -->
<script>
(function () {
    var body = document.getElementById('app-container');
    if (body) {
        setTimeout(function () {
            body.classList.remove('show-spinner');
        }, 4000);
    }
}());
</script>

<!-- ============================================================
     DATATABLES DEL PROYECTO
     Se usan los archivos propios (jquery.dataTables + skin Bootstrap 4),
     NO el bundle de DORE que tiene integración diferente y rompe admin.js.
     ============================================================ -->
<script src="<?= base_url('assets/js/plugins/datatables/jquery.dataTables.min.js') ?>"></script>
<script src="<?= base_url('assets/js/plugins/datatables/dataTables.bootstrap4.min.js') ?>"></script>

<!-- ============================================================
     PLUGINS DEL PROYECTO (datepicker, clockpicker, validación)
     ============================================================ -->
<script src="<?= base_url('assets/js/plugins/datatimepicker/datepicker.min.js') ?>"></script>
<script src="<?= base_url('assets/js/plugins/datatimepicker/datepicker.es.js') ?>"></script>
<script src="<?= base_url('assets/js/plugins/bootstrap-clockpicker/bootstrap-clockpicker.min.js') ?>"></script>
<script src="<?= base_url('assets/js/plugins/jquery-validation/jquery.validate.min.js') ?>"></script>

<!-- ============================================================
     SCRIPTS PRINCIPALES DEL PROYECTO
     jquery.common.pluggins.js → animate.js → admin.js
     IMPORTANTE: admin.js lee base_url desde el DOM:
         var route = $("#route").val();
     El input id="route" lo inyecta render() en Admin.php, dentro de <main>.
     NO declarar "var route" aquí como variable JS — admin.js lo sobreescribiría
     con undefined si el input no existiera, silenciando todos los AJAX.
     ============================================================ -->
<script src="<?= base_url('assets/js/jquery.common.pluggins.js') ?>"></script>
<script src="<?= base_url('assets/js/main/animate.js') ?>"></script>
<script src="<?= base_url('assets/js/main/admin.js') ?>"></script>
<!-- Navegación AJAX del menú + active state automático -->
<script src="<?= base_url('assets/js/main/admin-nav.js') ?>"></script>

<!-- ============================================================
     SCRIPTS EXTRA POR MÓDULO
     El controlador Admin::render() pasa $extraJS y $extraExternalJS
     para cargar JS específicos de cada vista (ej: admin_users.js).
     ============================================================ -->
<?php if (!empty($extraExternalJS)): ?>
    <?php foreach ($extraExternalJS as $js): ?>
        <script src="<?= $js ?>"></script>
    <?php endforeach; ?>
<?php endif; ?>

<?php if (!empty($extraJS)): ?>
    <?php foreach ($extraJS as $js):
        // Derivar el nombre del módulo desde el nombre del archivo
        // ej. "assets/js/main/admin_product_materials.js" → "admin_product_materials"
        $moduleName = pathinfo(basename($js), PATHINFO_FILENAME);
    ?>
        <script src="<?= base_url($js) ?>"
                data-module-script="true"
                data-module-name="<?= esc($moduleName) ?>"></script>
    <?php endforeach; ?>
<?php endif; ?>

</body>
</html>
