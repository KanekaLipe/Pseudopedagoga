const telInput = document.getElementById("telefone");

telInput.addEventListener("input", function () {
    let value = telInput.value.replace(/\D/g, "");

    value = value.replace(/^(\d{2})(\d)/g, "($1) $2");
    value = value.replace(/(\d{5})(\d)/, "$1-$2");

    telInput.value = value;
});
const botoes = document.querySelectorAll("#FiltroButtons button");

botoes.forEach(botao => {
    botao.addEventListener("click", () => {

        botoes.forEach(b => b.classList.remove("ativo"));

        botao.classList.add("ativo");
    });
});
let mediaRecorder;
let audioChunks = [];

const btnGravar = document.getElementById("btnGravar");
const btnParar = document.getElementById("btnParar");
const audioPreview = document.getElementById("audioPreview");

btnGravar.addEventListener("click", async () => {

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.start();

    audioChunks = [];

    mediaRecorder.ondataavailable = event => {
        audioChunks.push(event.data);
    };

});
btnParar.addEventListener("click", () => {

    if (recognition) {

        recognition.stop();

    }

});
import { db } from "./firebase.js";
import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

// Containers dos cards
const consultasHoje = document.getElementById("consultasHoje");
const consultasRealizadas = document.getElementById("consultasRealizadas");
const consultasCanceladas = document.getElementById("consultasCanceladas");

// ------------------ CARREGAR SESSÕES ------------------
async function carregarSessoes() {
    consultasHoje.innerHTML = "";
    consultasRealizadas.innerHTML = "";
    consultasCanceladas.innerHTML = "";

    const q = query(collection(db, "sessoes"), orderBy("criadoEm", "desc"));
    const snapshot = await getDocs(q);

    const hoje = new Date().toISOString().split("T")[0]; // yyyy-mm-dd

    snapshot.forEach(docSnap => {
        const dados = docSnap.data();

        // Criar card simplificado
        const card = document.createElement("div");
        card.classList.add("cardSessao");
        card.innerHTML = `
            <h3>${dados.paciente}</h3>
            <p><strong>E-mail / Telefone:</strong> ${dados.email || dados.telefone || "Não informado"}</p>
            <p><strong>Horário:</strong> ${dados.horario}</p>
        `;

        // Direcionar card para o container correto
        if (dados.status === "cancelada") {
            consultasCanceladas.appendChild(card);
        } else if (dados.status === "realizada") {
            consultasRealizadas.appendChild(card);
        } else if (dados.data === hoje) {
            consultasHoje.appendChild(card);
        }
    });
}

// ------------------ INICIALIZAÇÃO ------------------
carregarSessoes();
