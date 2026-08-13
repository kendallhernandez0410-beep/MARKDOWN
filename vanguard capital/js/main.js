document.addEventListener('DOMContentLoaded', () => {
  const loginView = document.getElementById('login-view');
  const dashboardView = document.getElementById('dashboard-view');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const logoutBtn = document.getElementById('logout-btn');
  const navUsername = document.getElementById('user-name');

  const modal = document.getElementById('client-modal');
  const openModalBtn = document.getElementById('open-modal-btn');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const cancelModalBtn = document.getElementById('cancel-modal-btn');
  const clientForm = document.getElementById('client-form');
  const modalTitle = document.getElementById('modal-title');
  const modalError = document.getElementById('modal-error');

  const overviewBtn = document.getElementById('btn-overview');
  const clientsBtn = document.getElementById('btn-clients');
  const reportsBtn = document.getElementById('btn-reports');
  const settingsBtn = document.getElementById('btn-settings');

  const overviewSection = document.getElementById('overview-section');
  const clientsSection = document.getElementById('clients-section');
  const reportsSection = document.getElementById('reports-section');
  const settingsSection = document.getElementById('settings-section');
  const clearStorageBtn = document.getElementById('btn-clear-storage');

  const sectionButtons = [overviewBtn, clientsBtn, reportsBtn, settingsBtn];

  const showDashboard = () => {
    loginView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    renderClients();
    navUsername.textContent = 'admin';
    showSection('overview');
  };

  const showLogin = () => {
    dashboardView.classList.add('hidden');
    loginView.classList.remove('hidden');
  };

  const setActiveSectionButton = (activeButton) => {
    sectionButtons.forEach(button => {
      button.classList.toggle('active', button === activeButton);
    });
  };

  const showSection = (section) => {
    overviewSection.classList.add('hidden');
    clientsSection.classList.add('hidden');
    reportsSection.classList.add('hidden');
    settingsSection.classList.add('hidden');

    if (section === 'clients') {
      clientsSection.classList.remove('hidden');
      setActiveSectionButton(clientsBtn);
    } else if (section === 'reports') {
      reportsSection.classList.remove('hidden');
      renderReports();
      setActiveSectionButton(reportsBtn);
    } else if (section === 'settings') {
      settingsSection.classList.remove('hidden');
      setActiveSectionButton(settingsBtn);
    } else {
      overviewSection.classList.remove('hidden');
      setActiveSectionButton(overviewBtn);
    }
  };

  // Siempre iniciar en la pantalla de login para evitar acceder directo al dashboard.
  clearSession();
  showLogin();

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value.trim();

    if (login(user, pass)) {
      setSession({ user: 'admin', active: true });
      loginError.classList.add('hidden');
      loginForm.reset();
      showDashboard();
    } else {
      loginError.textContent = 'Usuario o contraseña incorrectos.';
      loginError.classList.remove('hidden');
    }
  });

  logoutBtn.addEventListener('click', () => {
    logout();
    showLogin();
  });

  const openModal = (isEdit = false) => {
    modalError.classList.add('hidden');
    modalTitle.textContent = isEdit ? 'Editar Cliente' : 'Nuevo Cliente';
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

  overviewBtn.addEventListener('click', () => showSection('overview'));
  clientsBtn.addEventListener('click', () => showSection('clients'));
  reportsBtn.addEventListener('click', () => showSection('reports'));
  settingsBtn.addEventListener('click', () => showSection('settings'));

  clearStorageBtn.addEventListener('click', () => {
    if (confirm('¿Desea limpiar todos los datos de clientes?')) {
      clearClients();
      renderClients();
      showSection('overview');
    }
  });

  const renderReports = () => {
    const clients = getClients();
    const totalClients = clients.length;
    const totalCapital = clients.reduce((sum, client) => sum + Number(client.saldo), 0);
    const averageSaldo = totalClients === 0 ? 0 : totalCapital / totalClients;
    const byType = clients.reduce((summary, client) => {
      summary[client.tipoCuenta] = (summary[client.tipoCuenta] || 0) + 1;
      return summary;
    }, {});

    document.getElementById('report-total-clients').textContent = totalClients;
    document.getElementById('report-total-capital').textContent = `$${totalCapital.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    document.getElementById('report-average-saldo').textContent = `$${averageSaldo.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

    const breakdownEl = document.getElementById('report-account-breakdown');
    breakdownEl.innerHTML = '';
    Object.entries(byType).forEach(([type, count]) => {
      const li = document.createElement('li');
      li.textContent = `${type}: ${count}`;
      breakdownEl.appendChild(li);
    });
    if (Object.keys(byType).length === 0) {
      breakdownEl.innerHTML = '<li>No hay cuentas registradas.</li>';
    }

    const topClientsEl = document.getElementById('report-top-clients');
    topClientsEl.innerHTML = '';
    const topClients = [...clients]
      .sort((a, b) => Number(b.saldo) - Number(a.saldo))
      .slice(0, 3);

    if (topClients.length === 0) {
      topClientsEl.innerHTML = '<li>No hay clientes registrados.</li>';
    } else {
      topClients.forEach(client => {
        const li = document.createElement('li');
        li.textContent = `${client.nombre} ${client.apellido} — $${Number(client.saldo).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
        topClientsEl.appendChild(li);
      });
    }
  };
});
