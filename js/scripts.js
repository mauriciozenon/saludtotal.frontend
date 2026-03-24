$(document).ready(function () {
    // Variables de estado y configs globales
    let token = localStorage.getItem('token') || null;
    let userData = null;

    let isLoggedIn = false;
    let currentPage = 'home-page';
    const selectRol = document.getElementById("selectRol");
    const divEspecialidad = document.getElementById("selectEspecialidad").parentElement;

    selectRol.addEventListener("change", function () {
        if (selectRol.value == "2") {
            divEspecialidad.style.display = "block";
        } else {
            divEspecialidad.style.display = "none";
            document.getElementById("selectEspecialidad").value = "0";
        }
    });
    $.ajaxSetup({
        beforeSend: function (xhr) {
            if (token) {
                xhr.setRequestHeader('Authorization', 'Bearer ' + token);
            }
        }
    });
    checkLoggedIn();
    function parseJwt(token) {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(jsonPayload);
        } catch (e) {
            return null;
        }
    }

    function checkLoggedIn() {
        if (!token) return false;
        const payload = parseJwt(token);
        if (!payload) return false;
        const now = Math.floor(Date.now() / 1000);
        if (payload.exp && payload.exp < now) {
            // Token expirado
            logout();
            return false;
        }
        userData = payload;
        setLoggedIn(true);
        return true;
    }

    function login(tokenReceived) {
        token = tokenReceived;
        localStorage.setItem('token', token);
        userData = parseJwt(token);
        setLoggedIn(true);
    }
    function logout() {
        token = null;
        userData = null;
        localStorage.removeItem('token');
        setLoggedIn(false);
        navigateTo('home-page');
        showToast('Sesión cerrada correctamente', 'success');
    }

    function setLoggedIn(status) {
        if (status) {
            isLoggedIn = true;
            $('.logged-out-element').addClass('d-none');
            $('.logged-in-element').removeClass('d-none');
            // Podés mostrar nombre u otro dato del usuario
            // $('#userDisplayName').text(userData?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || 'Usuario');
        } else {
            isLoggedIn = false;
            $('.logged-out-element').removeClass('d-none');
            $('.logged-in-element').addClass('d-none');
            // $('#userDisplayName').text('');
        }
    }

    // Simulación de navegación
    function navigateTo(pageId) {
        // Ocultar todas las páginas
        $('#home-page, #doctors-page, #appointment-page, #my-appointments-page, #notifications-page').hide();

        // Mostrar la página seleccionada
        $('#' + pageId).show();

        // Actualizar estado actual
        currentPage = pageId;

        // Actualizar navegación activa
        $('.nav-link').removeClass('active');
        $('#nav-' + pageId.replace("-page", "")).addClass('active');

        // Scroll al inicio
        window.scrollTo(0, 0);
    }

    // Manejadores de navegación
    $('#nav-home').click(function () {
        navigateTo('home-page');
    });

    $('#nav-doctors').click(function () {
        navigateTo('doctors-page');       
        $.ajax({
            async: true,
            type: "get",
            url: "https://localhost:44309/api/usuario/ObtenerPorRol?idRol=2",
            dataType: "json",
            success: function (data) {
                let contenedorDeMedicos = $('#doctors-container');
                contenedorDeMedicos.empty(); // Limpia antes de agregar

                $.each(data, function (index, medico) {
                    let tarjeta = `
                    <div class="col-lg-4 col-md-6 mb-4">
                        <div class="card doctor-card">
                            <img src="D:\\UTN\\Tercer Cuatrimestre\\Metodologia de Sistemas l\\Salud Total Proyecto\\IMG\\foto-doctor.webp" class="card-img-top" alt="${medico.Nombre}">
                            <div class="card-body">
                                <h5 class="card-title">${medico.nombre}</h5>
                                <span class="badge badge-specialty">${medico.nombreEspecialidad}</span>
                                <p class="card-text mt-2">Especialista en ${medico.nombreEspecialidad} con experiencia comprobada.</p>
                                <div class="d-flex align-items-center mb-2">
                                    <i class="fas fa-phone-alt text-primary me-2"></i>
                                    <span>${medico.telefono}</span>
                                </div>
                                <div class="d-flex align-items-center">
                                    <i class="fas fa-envelope text-primary me-2"></i>
                                    <span>${medico.email}</span>
                                </div>
                            </div>
                            <div class="card-footer bg-white border-top-0">
                                <button class="btn btn-primary w-100 logged-in-element d-none" data-doctor-id="${medico.IdMedico}">Solicitar Turno</button>
                                <button class="btn btn-outline-primary w-100 logged-out-element" data-bs-toggle="modal" data-bs-target="#loginModal">Iniciar Sesión para Solicitar Turno</button>
                            </div>
                        </div>
                    </div>
                `;
                    contenedorDeMedicos.append(tarjeta);
                });
            },
            error: function () {
                alert("No se pudieron cargar los médicos.");
            }
        });
    });

    $('#nav-appointment').click(function () {
        if (isLoggedIn) {
            navigateTo('appointment-page');
        } else {
            showToast('Debe iniciar sesión para solicitar un turno', 'warning');
            $('#loginModal').modal('show');
        }
    });

    $('#nav-my-appointments').click(function () {
        if (isLoggedIn) {
            navigateTo('my-appointments-page');
        } else {
            showToast('Debe iniciar sesión para ver sus turnos', 'warning');
            $('#loginModal').modal('show');
        }
    });

    $('#nav-notifications').click(function () {
        if (isLoggedIn) {
            navigateTo('notifications-page');
        } else {
            showToast('Debe iniciar sesión para ver sus notificaciones', 'warning');
            $('#loginModal').modal('show');
        }
    });

    // Botones de CTA en home
    $('#hero-cta').click(function () {
        $('#loginModal').modal('show');
    });

    $('#hero-appointment-cta').click(function () {
        navigateTo('appointment-page');
    });

    // Funciones de autenticación
    $('#btn-login').click(function () {
        $('#loginModal').modal('show');
    });

    $('#btn-register').click(function () {
        $('#registerModal').modal('show');
    });

    $('#showRegisterModal').click(function () {
        $('#loginModal').modal('hide');
        $('#registerModal').modal('show');
    });

    $('#showLoginModal').click(function () {
        $('#registerModal').modal('hide');
        $('#loginModal').modal('show');
    });

    // Manejo de formularios
    $('#loginForm').submit(function (e) {
        e.preventDefault();
        const email = $('#loginEmail').val();
        const password = $('#loginPassword').val();

        $.ajax({
            type: 'POST',
            url: 'https://localhost:44309/api/auth/login', // Ajustá el puerto si es necesario
            contentType: 'application/json',
            data: JSON.stringify({
                Email: email,
                Password: password
            }),
            success: function (response) {
                console.log('Login exitoso:', response);
                login(response.token); // Guardar token
                showToast("Bienvenido/a " + userData?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'], 'success');
                $('#loginModal').modal('hide');
            },
            error: function (xhr) {
                showToast("Credenciales incorrectas.", 'error');
            },
        });
    });


    $('#registerForm').submit(function (e) {
        e.preventDefault();
        const password = $('#registerPassword').val();
        const confirmPassword = $('#registerConfirmPassword').val();

        if (password !== confirmPassword) {
            showToast('Las contraseñas no coinciden', 'error');
            return; 
        }
        if($('#select-rol option:selected').val() == 0){
            showToast('Por favor, seleccione un rol.', 'error');
            return; 
        }

        const usuario = {
            nombre: $('#registerName').val(),
            dni: $('#registerDNI').val(),
            telefono: $('#registerPhone').val(),
            email: $('#registerEmail').val(),
            direccion: $('#registerAddress').val(),
            password: password,
            idRol: $('#select-rol option:selected').val(),
            idEspecialidad: $('#selectEspecialidad option:selected').val()
        };
        $.ajax({
            url: 'https://localhost:44309/api/auth/registro', // ajustá el puerto si es necesario
            type: 'POST',
            data: JSON.stringify(usuario),
            contentType: 'application/json',
            success: function (response) {
                showToast("Usuario registrado correctamente.", 'success');
                $('#registerModal').modal('hide');
                $('#registerForm')[0].reset();
                setLoggedIn(true);
            },
            error: function (xhr, status, error) {
                console.error(error);
                alert("Ocurrió un error al registrar.");
            }
        });
    });

    // Simular login
    function simulateLogin() {
        // Mostrar mensaje de carga
        showToast('Iniciando sesión...', 'info');

        // Simular llamada a API
        setTimeout(function () {
            setLoggedIn(true);
            $('#loginModal').modal('hide');
            showToast('Sesión iniciada correctamente', 'success');
        }, 1000);
    }

    // Simular registro
    function simulateRegister() {
        // Mostrar mensaje de carga
        showToast('Procesando registro...', 'info');

        // Simular llamada a API
        setTimeout(function () {
            setLoggedIn(true);
            $('#registerModal').modal('hide');
            showToast('Registro completado correctamente', 'success');
        }, 1500);
    }

    // Cerrar sesión
    $('#btn-logout').click(function () {
        logout();
    });


    // Sistema de notificaciones Toast
    function showToast(message, type = 'info') {
        // Definir clases según tipo
        let bgClass;
        let icon;

        switch (type) {
            case 'success':
                bgClass = 'bg-success';
                icon = 'fas fa-check-circle';
                break;
            case 'error':
                bgClass = 'bg-danger';
                icon = 'fas fa-exclamation-circle';
                break;
            case 'warning':
                bgClass = 'bg-warning text-dark';
                icon = 'fas fa-exclamation-triangle';
                break;
            default:
                bgClass = 'bg-info';
                icon = 'fas fa-info-circle';
        }

        // Crear elemento toast
        const toastId = 'toast-' + Date.now();
        const toastHtml = `
                    <div id="${toastId}" class="toast ${bgClass} text-white" role="alert" aria-live="assertive" aria-atomic="true">
                        <div class="toast-header ${bgClass} text-white">
                            <i class="${icon} me-2"></i>
                            <strong class="me-auto">Salud Total</strong>
                            <small>Ahora</small>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
                        </div>
                        <div class="toast-body">
                            ${message}
                        </div>
                    </div>
                `;

        // Agregar al contenedor
        $('.toast-container').append(toastHtml);

        // Inicializar y mostrar toast
        const toastElement = new bootstrap.Toast(document.getElementById(toastId), {
            autohide: true,
            delay: 3000
        });

        toastElement.show();

        // Eliminar después de ocultarse
        $(`#${toastId}`).on('hidden.bs.toast', function () {
            $(this).remove();
        });
    }

    // === FUNCIONALIDAD DE SOLICITUD DE TURNO ===

    // Seleccionar médico
    $('#doctors-list a').click(function () {
        $('#doctors-list a').removeClass('active');
        $(this).addClass('active');

        // Actualizar resumen
        const doctorName = $(this).find('h6').text();
        $('#summary-doctor').text(doctorName);

        updateConfirmButton();
    });

    // Seleccionar día del calendario
    $('.calendar-day:not(.unavailable)').click(function () {
        $('.calendar-day').removeClass('selected');
        $(this).addClass('selected');

        // Actualizar resumen
        const day = $(this).text();
        $('#summary-date').text(`${day} de Abril, 2025`);
        $('#selected-date-display').text(`${day} de Abril, 2025`);

        updateConfirmButton();
    });

    // Seleccionar horario
    $('.time-slot.available').click(function () {
        $('.time-slot').removeClass('selected');
        $(this).addClass('selected');

        // Actualizar resumen
        const time = $(this).text();
        $('#summary-time').text(`${time} hs`);

        updateConfirmButton();
    });

    // Verificar si todos los campos están seleccionados
    function updateConfirmButton() {
        if ($('#doctors-list a.active').length &&
            $('.calendar-day.selected').length &&
            $('.time-slot.selected').length) {
            $('#btn-confirm-selection').prop('disabled', false);
        }

        // Verificar si además hay un motivo para habilitar el botón final
        if ($('#doctors-list a.active').length &&
            $('.calendar-day.selected').length &&
            $('.time-slot.selected').length &&
            $('#appointment-reason').val().trim() !== '') {
            $('#btn-submit-appointment').prop('disabled', false);
        } else {
            $('#btn-submit-appointment').prop('disabled', true);
        }
    }

    // Evento para habilitar botón cuando se ingresa motivo
    $('#appointment-reason').on('input', function () {
        updateConfirmButton();
    });

    // Botón de confirmar selección
    $('#btn-confirm-selection').click(function () {
        // Scroll a la sección de resumen
        $('html, body').animate({
            scrollTop: $('#appointment-reason').offset().top - 100
        }, 500);

        // Focus en el textarea
        $('#appointment-reason').focus();
    });

    // Botón de solicitar turno
    $('#btn-submit-appointment').click(function () {
        // Mostrar loading
        $(this).prop('disabled', true).html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Procesando...');

        // Simular envío
        setTimeout(function () {
            // Mostrar modal de confirmación
            $('#appointmentConfirmationModal').modal('show');

            // Restaurar botón
            $('#btn-submit-appointment').prop('disabled', false).html('Solicitar Turno');

            // Limpiar formulario
            $('#doctors-list a').removeClass('active');
            $('.calendar-day').removeClass('selected');
            $('.time-slot').removeClass('selected');
            $('#appointment-reason').val('');
            $('#summary-doctor').text('Seleccione un médico');
            $('#summary-date').text('Seleccione una fecha');
            $('#summary-time').text('Seleccione un horario');
        }, 2000);
    });

    // Ver mis turnos desde el modal de confirmación
    $('#view-appointments').click(function () {
        $('#appointmentConfirmationModal').modal('hide');
        navigateTo('my-appointments-page');
    });

    // Filtrar médicos por especialidad
    $('.btn-group button[data-specialty]').click(function () {
        // Marcar botón activo
        $('.btn-group button').removeClass('active');
        $(this).addClass('active');

        // Obtener especialidad
        const specialty = $(this).data('specialty');

        // Filtrar tarjetas (simulado)
        showToast('Filtro aplicado: ' + (specialty === 'all' ? 'Todos' : specialty), 'info');
    });

    // Buscar médicos
    $('#doctor-search').on('input', function () {
        // Aquí iría la lógica de búsqueda
        const term = $(this).val().trim();
        if (term.length > 2) {
            showToast('Buscando: ' + term, 'info');
        }
    });

    // Botones para refrescar
    $('#refresh-appointments').click(function () {
        showToast('Actualizando lista de turnos...', 'info');
    });

    $('#refresh-notifications').click(function () {
        showToast('Actualizando notificaciones...', 'info');
    });
});
