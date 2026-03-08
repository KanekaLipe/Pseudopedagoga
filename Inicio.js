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
// menu.js ou dentro do seu Script.js
document.addEventListener('DOMContentLoaded', () => {
    const btnHamburguer = document.getElementById('btnHamburguer');
    const sidebar = document.querySelector('.sidebar');

    // verifica se os elementos existem antes de usar
    if (btnHamburguer && sidebar) {

        // Abrir/fechar menu
        btnHamburguer.addEventListener('click', (e) => {
            e.stopPropagation(); // impede que o clique propague e feche o menu imediatamente
            sidebar.classList.toggle('active');
        });

        // Fechar sidebar ao clicar fora
        document.addEventListener('click', (e) => {
            if (!sidebar.contains(e.target) && !btnHamburguer.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
    }
});