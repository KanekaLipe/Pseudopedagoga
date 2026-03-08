// Sessoes.js
import { db } from "./firebase.js";
import {
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

document.addEventListener('DOMContentLoaded', () => {

    // ------------------ ELEMENTOS ------------------
    const btnAbrir = document.getElementById("btnAbrir");
    const formContainer = document.getElementById("modalForm");
    const cancelar = document.getElementById("cancelarForm");
    const lista = document.getElementById("SessaoConteiner1");
    const formSessao = document.getElementById("formSessao");

    const btnTodas = document.getElementById("filtroTodas");
    const btnAgendadas = document.getElementById("filtroAgendadas");
    const btnCanceladas = document.getElementById("filtroCanceladas");
    const btnRealizadas = document.getElementById("filtroRealizadas");

    const modalComentario = document.getElementById("modalComentario");
    const textoComentario = document.getElementById("textoComentario");
    const salvarComentario = document.getElementById("salvarComentario");
    const cancelarComentario = document.getElementById("cancelarComentario");
    const btnGravar = document.getElementById("btnGravar");

    let filtroAtual = "todas";
    let sessaoAtual = null;
    let recognition = null;
    let gravando = false;

    // ------------------ LISTA DE PACIENTES ------------------

    const inputPaciente = document.getElementById("nomePaciente");
    const listaPacientes = document.getElementById("listaPacientes");
    const telefoneInput = document.getElementById("telefone");

    const pacientesRef = collection(db, "pacientes");

    inputPaciente?.addEventListener("focus", async () => {

        listaPacientes.innerHTML = "";
        listaPacientes.classList.remove("hidden");

        const querySnapshot = await getDocs(pacientesRef);

        querySnapshot.forEach((docSnap) => {

            const paciente = docSnap.data();

            const item = document.createElement("div");
            item.classList.add("itemPaciente");

            item.innerText = paciente.nome;

            item.addEventListener("click", () => {

                inputPaciente.value = paciente.nome;

                if (paciente.telefone) {
                    telefoneInput.value = paciente.telefone;
                }

                listaPacientes.classList.add("hidden");

            });

            listaPacientes.appendChild(item);

        });

    });

    // ------------------ CHECAGEM ------------------
    if (!lista || !formSessao) return; // se a página não tiver Agenda, sai

    // ------------------ FILTROS ------------------
    btnTodas?.addEventListener("click", () => { filtroAtual = "todas"; carregarSessoes(); });
    btnAgendadas?.addEventListener("click", () => { filtroAtual = "agendada"; carregarSessoes(); });
    btnCanceladas?.addEventListener("click", () => { filtroAtual = "cancelada"; carregarSessoes(); });
    btnRealizadas?.addEventListener("click", () => { filtroAtual = "realizada"; carregarSessoes(); });

    // ------------------ ABRIR / FECHAR FORM ------------------
    btnAbrir?.addEventListener("click", () => formContainer.classList.remove("hidden"));
    cancelar?.addEventListener("click", () => formContainer.classList.add("hidden"));

    // ------------------ ENVIO DE NOVA SESSÃO ------------------
    formSessao?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nomePaciente = document.getElementById("nomePaciente")?.value || "";
        const dataConsulta = document.getElementById("dataConsulta")?.value || "";
        const horario = document.getElementById("horario")?.value || "";
        const telefone = document.getElementById("telefone")?.value || "";

        if (!nomePaciente || !dataConsulta || !horario) {
            alert("Preencha os campos obrigatórios!");
            return;
        }

        try {
            await addDoc(collection(db, "sessoes"), {
                paciente: nomePaciente,
                data: dataConsulta,
                horario: horario,
                telefone: telefone,
                status: "agendada",
                comentario: "",
                criadoEm: new Date()
            });

            alert("Sessão criada!");
            formSessao.reset();
            formContainer.classList.add("hidden");
            carregarSessoes();
        } catch (erro) {
            console.error("Erro ao criar sessão:", erro);
            alert("Erro ao criar sessão. Veja o console.");
        }
    });

    // ------------------ CARREGAR SESSÕES ------------------
    async function carregarSessoes() {
        if (!lista) return;
        lista.innerHTML = "";

        const q = query(collection(db, "sessoes"), orderBy("criadoEm", "desc"));
        const querySnapshot = await getDocs(q);

        querySnapshot.forEach((docSnap) => {
            const dados = docSnap.data();
            const id = docSnap.id;

            if (filtroAtual !== "todas" && dados.status !== filtroAtual) return;

            const card = document.createElement("div");
            card.classList.add("cardSessao");

            card.innerHTML = `
                <h3>${dados.paciente}</h3>
                <p><strong>Data:</strong> ${dados.data}</p>
                <p><strong>Horário:</strong> ${dados.horario}</p>
                <p><strong>Telefone:</strong> ${dados.telefone || "Não informado"}</p>
                <p><strong>Comentário:</strong> ${dados.comentario || "Nenhum"}</p>
                <button class="btnComentario" data-id="${id}">Adicionar Comentário</button>
                <label>Status:</label>
                <select class="statusSelect" data-id="${id}">
                    <option value="agendada" ${dados.status === "agendada" ? "selected" : ""}>Agendada</option>
                    <option value="realizada" ${dados.status === "realizada" ? "selected" : ""}>Realizada</option>
                    <option value="cancelada" ${dados.status === "cancelada" ? "selected" : ""}>Cancelada</option>
                </select>
            `;
            lista.appendChild(card);
        });

        // ------------------ EVENTOS DE STATUS ------------------
        document.querySelectorAll(".statusSelect").forEach(select => {
            select.addEventListener("change", async (e) => {
                const id = e.target.dataset.id;
                const novoStatus = e.target.value;
                if (!id) return;
                await updateDoc(doc(db, "sessoes", id), { status: novoStatus });
                carregarSessoes();
            });
        });

        // ------------------ EVENTOS DE COMENTÁRIO ------------------
        document.querySelectorAll(".btnComentario").forEach(botao => {
            botao.addEventListener("click", (e) => {
                sessaoAtual = e.target.dataset.id;
                textoComentario.value = "";
                modalComentario?.classList.remove("hidden");
            });
        });
    }

    // ------------------ MODAL DE COMENTÁRIO ------------------
    cancelarComentario?.addEventListener("click", () => {
        modalComentario?.classList.add("hidden");
    });

    salvarComentario?.addEventListener("click", async () => {
        if (!sessaoAtual) return;
        const texto = textoComentario?.value || "";
        if (!texto) { alert("Digite ou fale um comentário"); return; }

        await updateDoc(doc(db, "sessoes", sessaoAtual), { comentario: texto });
        modalComentario?.classList.add("hidden");
        if (textoComentario) textoComentario.value = "";
        carregarSessoes();
    });

    // ------------------ TRANSCRIÇÃO DE VOZ ------------------
    if (window.SpeechRecognition || window.webkitSpeechRecognition) {
        recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.lang = "pt-BR";
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event) => {
            let textoFinal = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) textoFinal += transcript + " ";
            }
            if (textoComentario) textoComentario.value += textoFinal;
        };

        recognition.onend = () => {
            if (gravando) recognition.start();
        };
    }

    btnGravar?.addEventListener("click", () => {
        if (!recognition) return alert("Reconhecimento de voz não suportado nesse navegador");
        if (!gravando) {
            recognition.start();
            gravando = true;
            btnGravar.innerText = "Parar gravação";
        } else {
            recognition.stop();
            gravando = false;
            btnGravar.innerText = "Gravar comentário";
        }
    });

    // ------------------ INICIALIZAÇÃO ------------------
    carregarSessoes();
});