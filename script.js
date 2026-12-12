const names = [];
const exclusions = []; // each item: [nameA, nameB]

const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const nameList = document.getElementById("name-list");

nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameInput.ariaValueMax.trim();
    if (name && !names.includes(name)) {
        names.push(name);
        renderNames();
    }
    nameInput.value = "";
});

function renderNames() {
    nameList.innerHTML = "";
    names.forEach((n) => {
        const li = document.createElement("li");
        li.textContent = n;
        nameList.appendChild(li);
    });
}