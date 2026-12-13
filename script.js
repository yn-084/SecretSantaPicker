const names = [];
const exclusions = []; // each item: [nameA, nameB]

const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const nameList = document.getElementById("name-list");
const nameMessage = document.getElementById("name-message");
const nameCount = document.getElementById("name-count");

const exclusionForm = document.getElementById("exclusion-form");
const excludeA = document.getElementById("exclude-a");
const excludeB = document.getElementById("exclude-b");
const exclusionList = document.getElementById("exclusion-list");
const exclusionMessage = document.getElementById("exclusion-message");

const drawButton = document.getElementById("draw-button");
const drawMessage = document.getElementById("message");
const resultsList = document.getElementById("results");
const revealAllButton = document.getElementById("reveal-all-button");
let rowControls = [];

const themeToggle = document.getElementById("theme-toggle");

themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark");
    themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
});

function secureRandomInt(max) {
    const arr = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    let x;
    do {
        crypto.getRandomValues(arr);
        x = arr[0];
    } while (x >= limit);

    return x % max;
}

function shuffle(list) {
    const copy = [...list];
    
    for (let i = copy.length - 1; i > 0; i--) {
        const j = secureRandomInt(i + 1);
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

function isExcluded(a, b) {
    return exclusions.some(
        ([x, y]) => (x === a && y === b) || (x === b && y === a)
    );
}

function generateDraw(maxAttempts = 20000) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const receivers = shuffle(names);
        const valid = names.every(
            (giver, i) => giver !== receivers[i] && !isExcluded(giver, receivers[i])
        );

        if (valid) {
            return names.map((giver, i) => ({giver, receiver: receivers[i]}));
        }
    }

    return null;
}

drawButton.addEventListener("click", () => {
    resultsList.innerHTML = "";
    drawMessage.textContent = "";

    if (names.length < 3) {
        drawMessage.textContent = "Add at least 3 names to draw.";
        return;
    }

    const assignments = generateDraw();
    if (!assignments) {
        drawMessage.textContent = "No valid draw is possible with these exclusions. Try removing one.";
        return;
    }

    renderResults(assignments);
});

function renderResults(assignments) {
    resultsList.innerHTML = "";
    rowControls = [];
    
    assignments.forEach(({giver, receiver}) => {
        const li = document.createElement("li");

        const label = document.createElement("span");
        label.textContent = giver;

        const revealBtn = document.createElement("button");
        revealBtn.type = "button";
        revealBtn.textContent = "Reveal";

        let shown = false;
        function setShown(value) {
            shown = !shown;
            label.textContent = shown ? `${giver} -> ${receiver}` : giver;
            revealBtn.textContent = shown ? "Hide" : "Reveal";
        }

        revealBtn.addEventListener("click", () => {
            setShown(!shown);
            updateRevealAllLabel();    
        });

        rowControls.push({setShown, isShown: () => shown});

        li.append(label, revealBtn);
        resultsList.appendChild(li);
    });

    revealAllButton.hidden = false;
    updateRevealAllLabel();
}

function updateRevealAllLabel() {
    const allShown = rowControls.length > 0 && rowControls.every((c) => c.isShown());
    revealAllButton.textContent = allShown ? "Hide All" : "Reveal All";
}

function clearResults() {
    resultsList.innerHTML = "";
    drawMessage.textContent = "";
    rowControls = [];
    revealAllButton.hidden = true;
}

revealAllButton.addEventListener("click", () => {
    const anyHidden = rowControls.some((c) => !c.isShown());

    if (anyHidden) {
        const ok = confirm("This will show everyone's match. If you are the coordinator, continue?");
        if (!ok) return;
    }

    rowControls.forEach((c) => c.setShown(anyHidden));
    updateRevealAllLabel();
})

exclusionForm.addEventListener("submit", (e) => {
    e.preventDefault();
    addExclusion(excludeA.value, excludeB.value);
});

function addExclusion(a, b) {
    if (!a || !b) {
        exclusionMessage.textContent = "Choose two people.";
        return;
    }

    if (a == b) {
        exclusionMessage.textContent = "Pick two different people.";
        return;
    }
    
    const exists = exclusions.some(
        ([x, y]) => (x === a && y === b) || (x === b && y === a)
    );

    if (exists) {
        exclusionMessage.textContent = `${a} and ${b} are already excluded.`;
        return;
    }

    exclusionMessage.textContent = "";
    exclusions.push([a, b]);
    renderExclusions();
}

function removeExclusion(index) {
    exclusions.splice(index, 1);
    renderExclusions();
}

function renderExclusionSelects() {
    const prevA = excludeA.value;
    const prevB = excludeB.value;

    [excludeA, excludeB].forEach((select) => {
        select.innerHTML = "";
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select a name";
        select.appendChild(placeholder);

        names.forEach((name) => {
            const option = document.createElement("option");
            option.value = name;
            option.textContent = name;
            select.appendChild(option);
        });
    });

    if (names.includes(prevA)) excludeA.value = prevA;
    if (names.includes(prevB)) excludeB.value = prevB;
}

function renderExclusions() {
    clearResults();
    exclusionList.innerHTML = "";

    if (exclusions.length === 0) {
        const li = document.createElement("li");
        li.textContent = "No exclusions yet.";
        exclusionList.appendChild(li);
        return;
    }

    exclusions.forEach(([a, b], index) => {
        const li = document.createElement("li");

        const label = document.createElement("span");
        label.textContent = `${a} </> ${b}`;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.textContent = "Remove";
        removeBtn.className = "remove-btn";
        removeBtn.addEventListener("click", () => removeExclusion(index));

        li.append(label, removeBtn);
        exclusionList.appendChild(li);
    });
}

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

    renderExclusionSelects();
    renderExclusions();
}

renderNames();