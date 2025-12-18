let nDiscs = 3;
colors = ["red", "deepskyblue", "greenyellow", "yellow", "cyan", "magenta"];
let selectedSlot = null;
let timer;
let moves;

let Discs = {};

function waitForClick(elements) {
    return new Promise(resolve => {
        const handler = (event) => {
            elements.forEach(el => el.removeEventListener("click", handler));
            resolve(event.currentTarget);
        };
        elements.forEach(el => el.addEventListener("click", handler));
    });
}

function discFormer (Discs, nDiscs) {
    for (let i = 0; i < nDiscs; i++) {
        let width = 80 - 11*i;
        let position = `c1s${6-i}`
        Discs[nDiscs - i] = [width, colors[i], position]; 
    }
}

function presentDiscs(Discs){
    let positions = [];
    for ( d in Discs) {
        let pos = Discs[d][2];
        positions.push(pos);
        let width = Discs[d][0];
        let color = Discs[d][1];
        let slot = document.getElementById(pos);
        slot.style.width = `${width}%`;
        slot.style.backgroundColor = color;
        slot.style.boxShadow = "";
        slot.style.cursor = "pointer";
        slot.removeEventListener("mouseenter", handleMouseEnter);
        slot.removeEventListener("mouseleave", handleMouseLeave);
        slot.addEventListener("mouseenter", handleMouseEnter)
        slot.addEventListener("mouseleave", handleMouseLeave)
    }
    for (let c = 1 ; c < 4; c++) {
        for (let s = 1; s < 7; s++) {
            let pos = `c${c}s${s}`;
            let slot = document.getElementById(pos);
            if (positions.includes(pos)) {
                continue;
            }else {
                slot.style.width = "";
                slot.style.backgroundColor = "";
                slot.style.cursor = "";
                slot.style.boxShadow = "";
                slot.removeEventListener("mouseenter", handleMouseEnter);
                slot.removeEventListener("mouseleave", handleMouseLeave);
            }
        }
    }
    let towers = document.querySelectorAll(".tower");
    for (let t of towers) {
        t.style.boxShadow = "";
        t.style.cursor = "default";
    }
}

function selectSlot(slot) {
    const isCurrentlySelected = (selectedSlot === slot);

    if (selectedSlot) {
        selectedSlot.style.boxShadow = "none";
    }

    document.querySelectorAll(".tower").forEach(tower => {
        tower.style.boxShadow = "none";       
        tower.style.cursor = "default";        
        tower.classList.remove("selectable-tower"); 
    });

    if (isCurrentlySelected) {
        console.log("should be doin it");
        selectedSlot = null;
        return false;
    } else {
        selectedSlot = slot;
        selectedSlot.style.boxShadow = "0px 0px 40px 10px rgba(252, 1, 55, 0.96)"; // Add new disc shadow
        let currentTower = selectedSlot.parentElement.parentElement;
        document.querySelectorAll(".tower").forEach(tower => {
            if (tower !== currentTower) {
                tower.style.boxShadow = "0px 0px 40px 10px rgba(43, 107, 217, 0.8)";
                tower.style.cursor = "pointer";
                tower.classList.add("selectable-tower");
            }
        });
        return true;
    }
}

async function discSelector (Discs) {
    let slots = [];
    for (d in Discs) {
        slots.push(Discs[d][2]);
    }

    let clickableElements = [];
    for (let slotId of slots) {
        let s = document.getElementById(slotId);
        let tower = s.parentElement;
        let isTop = Array.from(tower.children).find(sl => sl.style.width !== "") === s;     
        if (isTop) {
            clickableElements.push(s);
            s.style.cursor = "pointer";
        }
    }
    console.log("Reaching here 1");
    let clickedDisc = await waitForClick(clickableElements);
    console.log("Reaching here 2", selectedSlot, clickedDisc);
    const didSelect = selectSlot(clickedDisc);
    return didSelect ? clickedDisc : null;
}

async function towerSelector() {
    let clickableTowers = Array.from(document.querySelectorAll(".tower.selectable-tower"));
    if (clickableTowers.length === 0) {
        console.error("No clickable towers found!");
    }
    let selectedTower = await waitForClick(clickableTowers);
    return selectedTower;
}

function transferDisc(selectedDisc, destinedTower, Discs, Disc) {
    let selectedTower = selectedDisc.parentElement.parentElement;
    let towers = selectedTower.parentElement;
    let ini = selectedDisc;
    let dest;
    let slots = destinedTower.querySelector(".slotsContainer").children;
    for (let i = 0; i < 6 ; i++) {
        if (slots[slots.length-1-i].style.width == "") {
            dest = slots[slots.length-1-i];
            break;
        }}
    Discs[Disc][2] = dest.id;
    if (dest) {
        ini.removeEventListener("mouseenter", handleMouseEnter);
        ini.removeEventListener("mouseleave", handleMouseLeave);
        ini.style.boxShadow = "none";
        Discs[Disc][2] = dest.id;
        presentDiscs(Discs);
    }
    moves++;
    movesDisplayer();
    presentDiscs(Discs);
}

function handleMouseEnter() {
    if (this !== selectedSlot) {
        this.style.boxShadow = "0px 0px 40px 10px rgba(0, 0, 0, 0.8)";
    }
}

function handleMouseLeave() {
    if (this !== selectedSlot) {
        this.style.boxShadow = "none";
    }
}

function startTimer () {
    let timeSlot = document.getElementById("time");
    timeSlot.textContent = "00:00"
    let time = 0;
    timer = setInterval(() => {
        time++;
        let seconds = time % 60;
        let minutes = Math.floor(time / 60);
        timeSlot.textContent = (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
    }, 1000)
}

function stopTimer() {
    clearInterval(timer);
}

function movesDisplayer() {
    moveBox = document.getElementById("moves");
    moveBox.textContent = `${moves}`;
}

function messageDisplayer (message) {
    let messageBox = document.getElementById("message");
    messageBox.innerText = message;
    if (message == "Invalid move!") {
        messageBox.style.color = "red";
    } else if (message == "Game completed, well done!") {
        messageBox.style.color = "green";
        stopTimer();
    } else {
        messageBox.innerText = message;
    }
}

function moveChecker (Discs, selectedDisc, selectedTower) {
    let towerNum = selectedTower.id[6];
    let pos = [];
    for (let d in Discs) {
        pos.push(Discs[d][2]);
    }

    let topSlotPos;
    for (let s = 2; s < 7 ; s++) {
        let slotpos = `c${towerNum}s${s}`;
        if (pos.includes(slotpos)) {
            topSlotPos = slotpos;
            break;
        }
    }
    let disctop;
    for (let s = 1; s < 7; s++) {
        let slotpos = `c${selectedDisc.id[1]}s${s}`;
        if (pos.includes(slotpos)) {
            if (slotpos == selectedDisc.id) {
                disctop = true;
            } else {
                disctop = false;
            }
            break;
        }
    }

    slot = document.getElementById(topSlotPos);
    if (slot) {
        if ((slot.style.width > selectedDisc.style.width) && disctop) {
        return true;
    } else return false;
    } else {
        return true;
    }
}

function checkWin (selectedTower, nDiscs) {
    if (selectedTower.id === "tower_1") {
        return false;
    }

    let discCount = 0;
    selectedTower.querySelectorAll(".slot").forEach(slot => {
        if (slot.style.width !== "") discCount++;
    });

    if (discCount === nDiscs) {
        messageDisplayer("Game completed, well done!");
        return true;
    } else {
        return false;
    }
}


async function playMove (Discs, nDiscs) {
    while (true) {
        presentDiscs(Discs);
        let selectedDisc = await discSelector(Discs);

        let Disc;
        for (let d of Object.keys(Discs)) {
            if (selectedDisc && Discs[d][2] == selectedDisc.id) {
                Disc = d;
                break;
            }
        }

        if (!selectedDisc || !Disc) continue;

        let selectedTower = await towerSelector();

        if (selectedDisc && selectedTower) {
            if (moveChecker(Discs, selectedDisc, selectedTower)) {
                transferDisc(selectedDisc, selectedTower, Discs, Disc);
                messageDisplayer("");
                if (checkWin(selectedTower, nDiscs)) {
                    break;
                }
            } else {
                messageDisplayer("Invalid move!");
                presentDiscs(Discs);
            }
        }
    }
}

let resetbtn = document.getElementById("resetGame");
resetbtn.addEventListener("click", resetGame);

function resetGame() {
    
    let selectedDiscs = document.getElementById("nDiscs").value;
    localStorage.setItem("savedDiscs", selectedDiscs);

    location.reload(); 
}

window.onload = function() {
    let savedDiscs = localStorage.getItem("savedDiscs");
    if (savedDiscs) {
        document.getElementById("nDiscs").value = savedDiscs;
    }
};


let startbtn = document.getElementById("startGame");
startbtn.addEventListener("click", startGame);

function startGame() {
    startbtn.disabled = true;
    startTimer();

    moves = 0;
    movesDisplayer();

    messageDisplayer("Game started");

    let select = document.getElementById("nDiscs");
    let nDiscs = parseInt(select.value);
    Discs = {}
    discFormer(Discs, nDiscs);
    select.disabled = true;
    playMove(Discs, nDiscs);
}
