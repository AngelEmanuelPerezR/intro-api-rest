const API_URL = "https://68bb0e0d84055bce63f10701.mockapi.io/api/v1/dispositivos_IoT";

async function cargarMonitoreo() {
  try {
    // 1. Traemos todos los registros
    const res = await fetch(API_URL);
    let data = await res.json();

    // 2. Ordenamos por id descendente (más nuevo primero)
    data.sort((a, b) => b.id - a.id);

    // 3. Nos quedamos SOLO con los 10 primeros
    data = data.slice(0, 10);

    // 4. Insertamos en la tabla
    const tbody = document.getElementById("tablaMonitoreo");
    tbody.innerHTML = "";

    data.forEach(reg => {
      const fila = `
        <tr>
          <td>${reg.id ?? "-"}</td>
          <td>${reg.name ?? "-"}</td>
          <td>${reg.status ?? "-"}</td>
          <td>${reg.ip ?? "-"}</td>
          <td>${reg.date ?? "-"}</td>
        </tr>`;
      tbody.innerHTML += fila;
    });

    // 5. Mostrar último status (el primero de la lista)
    if (data.length > 0) {
      document.getElementById("ultimoStatus").textContent =
        "Último status: " + data[0].status;
    } else {
      document.getElementById("ultimoStatus").textContent = "Último status: ---";
    }
  } catch (error) {
    console.error("Error cargando monitoreo:", error);
  }
}

// 🔄 Ejecutar cada 2 segundos (polling)
setInterval(cargarMonitoreo, 2000);

// ▶️ Cargar inmediatamente al abrir
cargarMonitoreo();
