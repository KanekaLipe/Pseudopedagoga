import { db } from "./firebase.js";
import {
    collection,
    addDoc,
    getDocs,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {

    const btnAbrir = document.getElementById("btnAbrir");
    const formContainer = document.getElementById("FormConteiner");
    const form = document.getElementById("formPaciente");
    const lista = document.getElementById("PacientesConteiner");
    const cancelar = document.getElementById("cancelarForm");

    // 🔎 CAMPOS DA BUSCA (SEM ALTERAR HTML)
    const campoBusca = document.querySelector('input[type="search"]');
    const botaoBusca = document.querySelector('#Busca button');

    let textoBusca = "";


    // -------------------------
    // ABRIR FORMULÁRIO
    // -------------------------

    btnAbrir.addEventListener("click", () => {
        formContainer.classList.remove("hidden");
        lista.classList.add("hidden");
    });


    // -------------------------
    // CANCELAR FORM
    // -------------------------

    cancelar.addEventListener("click", () => {
        formContainer.classList.add("hidden");
        lista.classList.remove("hidden");
    });


    // -------------------------
    // BOTÃO DE BUSCA
    // -------------------------

    botaoBusca.addEventListener("click", () => {

        textoBusca = campoBusca.value.toLowerCase();

        carregarPacientes();

    });


    // -------------------------
    // CARREGAR PACIENTES
    // -------------------------

    async function carregarPacientes() {

        lista.innerHTML = "";

        const q = query(
            collection(db, "pacientes"),
            orderBy("criadoEm", "desc")
        );

        const snapshot = await getDocs(q);

        snapshot.forEach((docSnap) => {

            const paciente = docSnap.data();

            // 🔎 FILTRO DA BUSCA
            if (
                textoBusca !== "" &&
                !paciente.nome.toLowerCase().includes(textoBusca)
            ) {
                return;
            }

            const card = document.createElement("div");
            card.classList.add("cardPaciente");

            card.innerHTML = `
                <h3>${paciente.nome}</h3>

                <p><strong>Nascimento:</strong> ${paciente.nascimento}</p>

                <p><strong>Email:</strong> ${paciente.email}</p>

                <p><strong>Telefone:</strong> ${paciente.telefone}</p>
            `;

            lista.appendChild(card);

        });

    }


    // -------------------------
    // SALVAR PACIENTE
    // -------------------------

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        const nome = document.getElementById("nomePaciente").value;
        const nascimento = document.getElementById("dataNascimento").value;
        const email = document.getElementById("contato").value;
        const telefone = document.getElementById("telefone").value;

        await addDoc(collection(db, "pacientes"), {
            nome,
            nascimento,
            email,
            telefone,
            criadoEm: new Date()
        });

        form.reset();

        formContainer.classList.add("hidden");
        lista.classList.remove("hidden");

        carregarPacientes();

    });


    carregarPacientes();

});