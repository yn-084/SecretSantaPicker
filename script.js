const names = [];
const exclusions = []; // each item: [nameA, nameB]

const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const nameList = document.getElementById("name-list");
const nameMessage = document.getElementById("name-message");
const nameCount = document.getElementById("name-count");

nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    addName(nameInput.value);
    nameInput.value = "";
    nameInput.focus();
});

function addName(raw) {
    const name = raw.trim().replace(/\s+/g, " ");
    if (!name) return;

    const duplicate = names.some((n) => n.toLowerCase() === name.toLowerCase());
    if (duplicate) {
        nameMessage.textContent = `"${name}" is already on the list.`;
        return;
    }

    nameMessage.textContent = "";
    names.push(name);
    renderNames();
}

function removeNames(name) {
    const index = names.indexOf(name);
    if (index === -1) return;
    names.splice(index, 1);

    // drop any exclusions that involve the removed person
    for (let i = exclusions.length - 1; i >= 0; i--) {
        if (exclusions[i].includes(name)) exclusions.splice(i, 1);
    }

    nameMessage.textContent = "";
    renderNames();
}

function renderNames() {
    nameList.innerHTML = "";

    names.forEach((name) => {
        const li = document.createElement("li");

        const label = document.createElement("span");
        label.textContent = name;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.textContent = "Remove";
        removeBtn.className = "remove-btn";
        removeBtn.addEventListener("click", () => removeNames(name));

        li.append(label, removeBtn);
        nameList.appendChild(li);
    });

    nameCount.textContent = 
        names.length === 0
            ? "No names yet."
            : `${names.length} ${names.length === 1 ? "person" : "people"} added` +
                (names.length < 3 ? " (you need at least 3 people to draw.)" : ".")
}

renderNames();