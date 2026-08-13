import { getClients, saveClients } from './storage.js';

export const renderClients = () => {
  const clients = getClients();
  const tbody = document.getElementById('clients-tbody');
  const countEl = document.getElementById('total-clients-count');
  const capitalEl = document.getElementById('total-capital-sum');

  tbody.innerHTML = '';

  let totalCapital = 0;

  clients.forEach(client => {
    totalCapital += Number(client.saldo);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${client.id}</td>
      <td>${client.nombre} ${client.apellido}</td>
      <td>${client.identificacion}</td>
      <td>${client.correo}</td>
      <td>${client.telefono}</td>
      <td>${client.tipoCuenta}</td>
      <td>$${Number(client.saldo).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
      <td>
        <button class="btn btn-edit" data-id="${client.id}">Editar</button>
        <button class="btn btn-danger" data-id="${client.id}">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  countEl.textContent = clients.length;
  capitalEl.textContent = `$${totalCapital.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
};

export const validateClient = (data, currentId = null) => {
  const clients = getClients();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!data.nombre || !data.apellido || !data.identificacion || !data.correo || !data.telefono || !data.saldo) {
    return "Todos los campos son obligatorios.";
  }

  if (!emailRegex.test(data.correo)) {
    return "El correo electrónico no es válido.";
  }

  if (isNaN(data.saldo) || Number(data.saldo) < 0) {
    return "El saldo debe ser un número mayor o igual a 0.";
  }

  const idExists = clients.some(c => c.identificacion === data.identificacion && c.id !== Number(currentId));
  if (idExists) {
    return "La identificación ya se encuentra registrada.";
  }

  const emailExists = clients.some(c => c.correo === data.correo && c.id !== Number(currentId));
  if (emailExists) {
    return "El correo electrónico ya se encuentra registrado.";
  }

  return null;
};

export const addClient = (data) => {
  const clients = getClients();
  const newId = clients.length > 0 ? Math.max(...clients.map(c => c.id)) + 1 : 1;
  const newClient = { id: newId, ...data, saldo: Number(data.saldo) };
  clients.push(newClient);
  saveClients(clients);
  renderClients();
};

export const updateClient = (id, data) => {
  let clients = getClients();
  clients = clients.map(c => c.id === Number(id) ? { ...c, ...data, saldo: Number(data.saldo) } : c);
  saveClients(clients);
  renderClients();
};

export const deleteClient = (id) => {
  if (confirm("¿Está seguro de eliminar este cliente?")) {
    let clients = getClients();
    clients = clients.filter(c => c.id !== Number(id));
    saveClients(clients);
    renderClients();
  }
};