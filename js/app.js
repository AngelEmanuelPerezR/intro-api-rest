const API_URL = "https://68bb0e0d84055bce63f10701.mockapi.io/api/v1/dispositivos_IoT";

// --- helpers ---
async function getPublicIP() {
  try {
    const r = await fetch("https://api.ipify.org?format=json");
    const j = await r.json();
    return j.ip || "0.0.0.0";
  } catch {
    return "0.0.0.0";
  }
}
function nowCDMX() {
  return new Date().toLocaleString("es-MX", { timeZone: "America/Mexico_City" });
}

// --- elementos del DOM (IDs deben existir en index.html) ---
const form = document.getElementById("statusForm");
const deviceSelect = document.getElementById("deviceName");
const statusSelect = document.getElementById("status");
const tbody = document.getElementById("registrosTabla");
const ultimoStatusEl = document.getElementById("ultimoStatus");

// --- cargar últimos 5 por dispositivo (orden descendente) ---
async function cargarRegistros(dispositivo) {
  if (!dispositivo) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-muted">Selecciona un dispositivo.</td></tr>`;
    ultimoStatusEl.textContent = "Último status: ---";
    return;
  }

  try {
    // Trae registros del dispositivo, ordena y corta a 5
    const res = await fetch(`${API_URL}?name=${encodeURIComponent(dispositivo)}`);
    if (!res.ok) throw new Error("HTTP " + res.status);
    let data = await res.json();

    // id en MockAPI suele ser string -> convertir a número para ordenar bien
    data.sort((a, b) => Number(b.id) - Number(a.id));
    data = data.slice(0, 5);

    // Render
    tbody.innerHTML = "";
    for (const reg of data) {
      tbody.insertAdjacentHTML(
        "beforeend",
        `<tr>
          <td>${reg.id ?? "-"}</td>
          <td>${reg.name ?? "-"}</td>
          <td>${reg.status ?? "-"}</td>
          <td>${reg.ip ?? "-"}</td>
          <td>${reg.date ?? "-"}</td>
        </tr>`
      );
    }

    ultimoStatusEl.textContent = data[0]
      ? `Último status: ${data[0].status}`
      : "Último status: ---";
  } catch (err) {
    console.error("Error al cargar registros:", err);
  }
}

// --- envío de formulario ---
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = deviceSelect.value;
  const status = statusSelect.value;
  if (!name || !status) return;

  const ip = await getPublicIP();
  const nuevoRegistro = { name, status, ip, date: nowCDMX() };

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevoRegistro),
    });
    if (!res.ok) throw new Error("HTTP " + res.status);

    // refresca la tabla del dispositivo actual
    await cargarRegistros(name);

    // resetea manteniendo el dispositivo seleccionado
    form.reset();
    deviceSelect.value = name;
  } catch (err) {
    console.error("Error al enviar registro:", err);
  }
});

// --- cambio de dispositivo recarga la tabla ---
deviceSelect.addEventListener("change", (e) => {
  cargarRegistros(e.target.value);
});

// --- cargar al abrir si ya hay seleccionado ---
document.addEventListener("DOMContentLoaded", () => {
  if (deviceSelect.value) cargarRegistros(deviceSelect.value);
});
