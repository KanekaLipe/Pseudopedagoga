import { db } from "./firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

const btnNotificacao = document.getElementById("btnNotificacao");
const painel = document.getElementById("painelNotificacao");
const lista = document.getElementById("listaNotificacoes");
const contador = document.getElementById("contadorNotificacao");

const som = new Audio("./Minecraft Item Drop Sound Effect! - TrueAxo.mp3");

btnNotificacao?.addEventListener("click", () => {
    painel.classList.toggle("hidden");
});

async function carregarNotificacoes() {

    if (!lista) return;

    lista.innerHTML = "";
    let total = 0;

    const agora = new Date();

    const querySnapshot = await getDocs(collection(db, "sessoes"));

    querySnapshot.forEach(docSnap => {

        const sessao = docSnap.data();

        if (sessao.status !== "agendada") return;

        const horarioSessao = new Date(`${sessao.data}T${sessao.horario}`);

        const diff = (horarioSessao - agora) / 60000;

        if (diff > 0 && diff <= 30) {

            total++;

            const item = document.createElement("div");
            item.classList.add("notificacaoItem");

            item.innerHTML = `
            <strong>${sessao.paciente}</strong><br>
            Sessão às ${sessao.horario}
            `;

            lista.appendChild(item);

        }

    });

    contador.innerText = total;

    if (total > 0) {
        som.currentTime = 0;
        som.play().catch(() => { });
    }

}

setInterval(carregarNotificacoes, 60000);

carregarNotificacoes();