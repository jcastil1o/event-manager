const API_URL = "http://localhost:5000/api/events";
const API_PARTICIPANTS = "http://localhost:5000/api/participants";
let events = [];

document.addEventListener("DOMContentLoaded", () => {
  loadEvents();
  loadEventsForRegistration();
  document.getElementById("save-btn").addEventListener("click", createEvent);
  document.getElementById("register-form").addEventListener("submit", registerParticipant);
});

async function loadEvents() {
  try {
    const res = await fetch(API_URL);
    events = await res.json();
    renderEvents();
  } catch (error) {
    console.error("Error cargando eventos:", error);
    // Si hay error de conexión, usar datos de memoria
    renderEvents();
  }
}

async function loadEventsForRegistration() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    const select = document.getElementById("p-event");
    
    if (data.length === 0) {
      select.innerHTML = '<option value="">No hay eventos disponibles</option>';
      return;
    }
    
    select.innerHTML = '<option value="">Selecciona un evento...</option>' + 
      data.map(e => `<option value="${e._id}">${e.title} - ${e.date || 'Sin fecha'}</option>`).join("");
  } catch (error) {
    console.error("Error cargando eventos para registro:", error);
    const select = document.getElementById("p-event");
    select.innerHTML = '<option value="">Error al cargar eventos</option>';
  }
}

function renderEvents() {
  const list = document.getElementById("events-list");
  const countEl = document.getElementById("events-count");
  
  countEl.textContent = `${events.length} evento${events.length !== 1 ? 's' : ''}`;
  
  if (events.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <h3>No hay eventos</h3>
        <p>Crea tu primer evento para comenzar</p>
      </div>
    `;
    return;
  }

  list.innerHTML = "";
  events.forEach((ev, index) => {
    const card = document.createElement("div");
    card.className = "event-card";
    card.style.animationDelay = `${index * 0.1}s`;
    
    const dateStr = ev.date ? new Date(ev.date + 'T00:00:00').toLocaleDateString('es-ES', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }) : '';
    
    card.innerHTML = `
      <div class="event-header">
        <h3>${ev.title}</h3>
      </div>
      <div class="event-meta">
        ${ev.date ? `<div class="meta-item">📅 ${dateStr}</div>` : ''}
        ${ev.time ? `<div class="meta-item">🕐 ${ev.time}</div>` : ''}
        ${ev.location ? `<div class="meta-item">📍 ${ev.location}</div>` : ''}
      </div>
      ${ev.description ? `<div class="event-description">${ev.description}</div>` : ''}
      <div class="event-actions">
        <button class="btn-small btn-delete" onclick="deleteEvent('${ev._id || index}')">🗑️ Eliminar</button>
      </div>
    `;
    list.appendChild(card);
  });
}

async function createEvent() {
  const title = document.getElementById("title").value;
  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;
  const location = document.getElementById("location").value;
  const description = document.getElementById("description").value;

  if (!title.trim()) {
    showMessage("⚠️ El título es obligatorio", "error");
    return;
  }

  const newEvent = { title, date, time, location, description };

  try {
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEvent),
    });
    showMessage("✅ Evento creado exitosamente", "success");
  } catch (error) {
    console.error("Error creando evento:", error);
    // Si hay error, agregar localmente
    newEvent._id = Date.now().toString();
    events.push(newEvent);
    showMessage("✅ Evento creado (modo local)", "success");
  }
  
  clearForm();
  loadEvents();
  loadEventsForRegistration();
}

async function deleteEvent(id) {
  if (!confirm("¿Estás seguro de eliminar este evento?")) return;

  try {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    showMessage("🗑️ Evento eliminado", "success");
  } catch (error) {
    console.error("Error eliminando evento:", error);
    // Si hay error, eliminar localmente
    events = events.filter((e, i) => (e._id || i.toString()) !== id);
    showMessage("🗑️ Evento eliminado (modo local)", "success");
  }
  
  loadEvents();
  loadEventsForRegistration();
}

async function registerParticipant(e) {
  e.preventDefault();
  
  const name = document.getElementById("p-name").value;
  const email = document.getElementById("p-email").value;
  const eventId = document.getElementById("p-event").value;

  if (!eventId) {
    showMessage("⚠️ Por favor selecciona un evento", "error");
    return;
  }

  try {
    const res = await fetch(API_PARTICIPANTS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, eventId })
    });

    const data = await res.json();
    
    if (res.ok) {
      showMessage(`🎉 ${data.message || 'Registro exitoso! Se enviará un correo de confirmación'}`, "success");
      clearRegistrationForm();
    } else {
      showMessage(`❌ ${data.error || 'Error en el registro'}`, "error");
    }
  } catch (error) {
    console.error("Error registrando participante:", error);
    showMessage("❌ Error al conectar con el servidor", "error");
  }
}

function clearForm() {
  document.getElementById("title").value = "";
  document.getElementById("date").value = "";
  document.getElementById("time").value = "";
  document.getElementById("location").value = "";
  document.getElementById("description").value = "";
}

function clearRegistrationForm() {
  document.getElementById("p-name").value = "";
  document.getElementById("p-email").value = "";
  document.getElementById("p-event").selectedIndex = 0;
}

function showMessage(message, type = "success") {
  const msg = document.createElement("div");
  msg.className = type === "success" ? "success-message" : "error-message";
  msg.textContent = message;
  document.body.appendChild(msg);
  setTimeout(() => msg.remove(), 4000);
}