// ===== COMPLETA AQUÍ TUS DATOS (lo vacío no se muestra) =====
const EVENTO = {
    fecha: "2026-12-19",      // formato AAAA-MM-DD, ej: "2027-03-20"
    hora: "19:00",       // formato 24 h, ej: "19:00"
    lugar: "Salon Botanilla",      // ej: "Salón Los Robles, Pasto"
    mapa: "",       // enlace de Google Maps
    whatsapp: "3007536544"    // con indicativo y sin +, ej: "573001234567"
};

const $ = (id) => document.getElementById(id);
const music = $("backgroundMusic");
const musicControl = $("musicControl");

// Abrir invitación (se abre aunque la música falle)
$("openInvitation").addEventListener("click", () => {
    music.play().catch((error) => console.warn("Sin música:", error));
    $("invitationContent").classList.remove("hidden");
    musicControl.classList.remove("hidden");
    window.scrollTo(0, 0);
    $("welcomeScreen").classList.add("exit");
});

musicControl.addEventListener("click", () => {
    if (music.paused) music.play().catch(() => {});
    else music.pause();
});

function updateMusicButton() {
    const playing = !music.paused;
    musicControl.textContent = playing ? "♫" : "Ⅱ";
    musicControl.classList.toggle("playing", playing);
    musicControl.setAttribute("aria-label", playing ? "Pausar música" : "Reanudar música");
}
music.addEventListener("play", updateMusicButton);
music.addEventListener("pause", updateMusicButton);

// Datos del evento
const { fecha, hora, lugar, mapa, whatsapp } = EVENTO;

if (fecha) {
    $("dateText").textContent = new Date(`${fecha}T12:00`).toLocaleDateString("es-CO", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
}
if (hora) {
    $("timeText").textContent = new Date(`2000-01-01T${hora}`).toLocaleTimeString("es-CO", {
        hour: "numeric", minute: "2-digit"
    });
}
if (lugar) $("placeText").textContent = lugar;

function showLink(id, url) {
    $(id).href = url;
    $(id).classList.remove("hidden");
}
if (mapa) showLink("mapButton", mapa);
if (whatsapp) {
    const texto = encodeURIComponent("¡Hola! Confirmo mi asistencia al grado de Santiago.");
    showLink("rsvpButton", `https://wa.me/${whatsapp}?text=${texto}`);
}

// Cuenta regresiva (hora de Colombia)
if (fecha && hora) {
    const target = new Date(`${fecha}T${hora}:00-05:00`).getTime();
    const tick = () => {
        const left = Math.floor((target - Date.now()) / 1000);
        $("countdown").classList.toggle("hidden", left <= 0);
        if (left <= 0) return;
        $("days").textContent = Math.floor(left / 86400);
        $("hours").textContent = Math.floor(left / 3600) % 24;
        $("minutes").textContent = Math.floor(left / 60) % 60;
        $("seconds").textContent = left % 60;
    };
    tick();
    setInterval(tick, 1000);
}

// Aparición al desplazarse
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
    });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Destellos plateados
const canvas = $("stars");
const ctx = canvas.getContext("2d");
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let stars = [];

function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    stars = Array.from({ length: Math.min(90, innerWidth / 8) }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        r: Math.random() * 1.3 + 0.3,
        phase: Math.random() * 6.28,
        speed: Math.random() * 0.15 + 0.05
    }));
    if (still) draw(0);
}

function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
        if (!still) s.y = (s.y - s.speed + canvas.height) % canvas.height;
        ctx.fillStyle = `rgba(220, 230, 245, ${0.35 + 0.3 * Math.sin(time / 900 + s.phase)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, 6.28);
        ctx.fill();
    }
    if (!still) requestAnimationFrame(draw);
}

addEventListener("resize", resize);
resize();
if (!still) requestAnimationFrame(draw);
