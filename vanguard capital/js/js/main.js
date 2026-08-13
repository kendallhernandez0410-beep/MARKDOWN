import { login, logout, isAuthenticated } from './auth.js';
import { renderClients, addClient, updateClient, deleteClient, validateClient } from './clientes.js';
import { getClients } from './storage.js';

document.addEventListener('DOMContentLoaded', () => {
  // Elementos DOM
  const loginView = document.getElementById('login-view');
  const dashboardView = document.getElementById('dashboard-view');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const logoutBtn = document.getElementById('logout-btn');

  const modal = document.getElementById('client-modal');
  const openModalBtn = document.getElementById('open-modal-btn');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const cancelModalBtn = document.getElementById('cancel-modal-btn');
  const clientForm = document.getElementById('client-form');
  const modalTitle = document.getElementById('modal-title');
  const modalError = document.getElementById('modal-error');

  // Control Vistas
  const showDashboard = () => {
    loginView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    renderClients();
  };

  const showLogin = () => {
    dashboardView.classList.add('hidden');
    loginView.classList.remove('hidden');
  };

  // Inicializar Estado
  if (isAuthenticated()) {
    showDashboard();
  } else {
    showLogin();
  }

  // Evento Login
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (login(user, pass)) {
      loginError.classList.add('hidden');
      loginForm.reset();
      showDashboard();
    } else {
      loginError.textContent = "Usuario o contraseña incorrectos.";
      loginError.classList.remove('hidden');
    }
  });

  // Evento Logout
  logoutBtn.addEventListener('click', () => {
    logout();
    showLogin();
  });

  // Modales
  const openModal = (isEdit = false) => {
    modalError.classList.add('hidden');
    modalTitle.textContent = isEdit ? "Editar Cliente" : "Nuevo Cliente";
    modal.classList.remove('hidden');
  };

  const closeModal = () => {
    modal.classList.add('hidden');
    clientForm.reset();
    document.getElementById('client-id').value = '';
  };

  openModalBtn.addEventListener('click', () => openModal(false));
  closeModalBtn.addEventListener('click', closeModal);
  cancelModalBtn.addEventListener('click', closeModal);

  // Guardar / Editar Cliente
  clientForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const clientId = document.getElementById('client-id').value;

    const formData = {
      nombre: document.getElementById('nombre').value.trim(),
      apellido: document.getElementById('apellido').value.trim(),
      identificacion: document.getElementById('identificacion').value.trim(),
      correo: document.getElementById('correo').value.trim(),
      telefono: document.getElementById('telefono').value.trim(),
      tipoCuenta: document.getElementById('tipoCuenta').value,
      saldo: document.getElementById('saldo').value
    };

    const error = validateClient(formData, clientId);
    if (error) {
      modalError.textContent = error;
      modalError.classList.remove('hidden');
      return;
    }

    if (clientId) {
      updateClient(clientId, formData);
    } else {
      addClient(formData);
    }

    closeModal();
  });

  // Acciones en Tabla (Editar / Eliminar)
  document.getElementById('clients-tbody').addEventListener('click', (e) => {
    const id = e.target.getAttribute('data-id');
    if (!id) return;

    if (e.target.classList.contains('btn-danger')) {
      deleteClient(id);
    } else if (e.target.classList.contains('btn-edit')) {
      const clients = getClients();
      const client = clients.find(c => c.id === Number(id));
      if (client) {
        document.getElementById('client-id').value = client.id;
        document.getElementById('nombre').value = client.nombre;
        document.getElementById('apellido').value = client.apellido;
        document.getElementById('identificacion').value = client.identificacion;
        document.getElementById('correo').value = client.correo;
        document.getElementById('telefono').value = client.telefono;
        document.getElementById('tipoCuenta').value = client.tipoCuenta;
        document.getElementById('saldo').value = client.saldo;
        openModal(true);
      }
    }
  });
});