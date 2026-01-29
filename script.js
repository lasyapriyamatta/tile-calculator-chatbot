let lang = "en";

const messages = {
  en: {
    welcome: "👋 Hi! Welcome to Arqonz Tile Calculator.",
    askType: "Are you looking for floor or wall tiles?",
    askArea: "What is the total area you want to cover? (e.g., 100 sq.ft or 20 sq.m)",
    askSize: "Choose tile size:\n1. 300x300 mm\n2. 600x600 mm\nType 1 or 2.",
    resultIntro: (tiles, boxes) => `📐 You need ${tiles} tiles (${boxes} boxes) including 10% buffer.`,
    askProduct: "Would you like to see matching tiles? (yes/no)",
    showTiles: "🔸 Ceramic Floor Tile\n🔸 Marble Finish Wall Tile\n🔸 Anti-skid Outdoor Tile",
    done: "Okay! Let me know if you need help again.",
    errorType: "Please type 'floor' or 'wall'",
    errorArea: "Please provide area like '100 sq.ft' or '20 sq.m'"
  },
  te: {
    welcome: "👋 హాయ్! Arqonz టైల్ కాలిక్యులేటర్‌కి స్వాగతం.",
    askType: "మీకు ఫ్లోర్ టైల్స్ కావాలా లేక వాల్ టైల్స్?",
    askArea: "మొత్తం విస్తీర్ణం ఎంత? ఉదా: 100 sq.ft లేదా 20 sq.m",
    askSize: "టైల్ సైజ్ ఎంచుకోండి:\n1. 300x300 mm\n2. 600x600 mm\n1 లేదా 2 టైప్ చేయండి.",
    resultIntro: (tiles, boxes) => `📐 మీరు ${tiles} టైల్స్ (${boxes} బాక్సులు) అవసరం (10% బఫర్ తో).`,
    askProduct: "మీ ఎంపికకు సరిపోయే టైల్స్ చూడాలా? (yes/no)",
    showTiles: "🔸 సిరామిక్ ఫ్లోర్ టైల్\n🔸 మార్బుల్ ఫినిష్ వాల్ టైల్\n🔸 యాంటీ స్కిడ్ ఔట్‌డోర్ టైల్",
    done: "సరే! మళ్లీ సహాయం కావాలంటే చెప్పండి.",
    errorType: "'floor' లేదా 'wall' అని టైప్ చేయండి",
    errorArea: "'100 sq.ft' లేదా '20 sq.m' అని టైప్ చేయండి"
  }
};

function t(key, ...args) {
  const msg = messages[lang][key];
  return typeof msg === "function" ? msg(...args) : msg;
}

function setLanguage(newLang) {
  lang = newLang;
  alert("Language set to " + newLang.toUpperCase());
  chatBox.innerHTML = "";
  step = 0;
  nextStep("");
}

let step = 0;
let data = {};
const chatBox = document.getElementById("chat-box");

function addMessage(msg, sender = "bot") {
  const div = document.createElement("div");
  div.className = `message ${sender}`;
  div.textContent = msg;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function handleInput() {
  const inputBox = document.getElementById("user-input");
  const msg = inputBox.value.trim();
  if (!msg) return;

  addMessage(msg, "user");
  inputBox.value = "";
  setTimeout(() => nextStep(msg), 500);
}

function nextStep(msg) {
  msg = msg.toLowerCase();
  switch (step) {
    case 0:
      addMessage(t("askType"));
      step++;
      break;
    case 1:
      if (msg.includes("floor") || msg.includes("wall")) {
        data.type = msg;
        addMessage(t("askArea"));
        step++;
      } else {
        addMessage(t("errorType"));
      }
      break;
    case 2:
      const areaMatch = msg.match(/([\d.]+)\s*(sq\.?ft|sq\.?m)/i);
      if (areaMatch) {
        let value = parseFloat(areaMatch[1]);
        let unit = areaMatch[2].toLowerCase();
        data.areaSqFt = unit.includes("m") ? value * 10.764 : value;
        addMessage(t("askSize"));
        step++;
      } else {
        addMessage(t("errorArea"));
      }
      break;
    case 3:
      let tileSize = msg.includes("2") ? 600 : 300;
      let tileArea = (tileSize * tileSize) / 1e6 * 10.764;
      let totalTiles = Math.ceil((data.areaSqFt / tileArea) * 1.1);
      let boxes = Math.ceil(totalTiles / 10);
      data.tileSize = tileSize;
      data.totalTiles = totalTiles;
      data.totalBoxes = boxes;
      addMessage(t("resultIntro", totalTiles, boxes));
      addMessage(t("askProduct"));
      step++;
      break;
    case 4:
      if (msg === "yes") {
        addMessage(t("showTiles"));
      } else {
        addMessage(t("done"));
      }
      step++;
      break;
    default:
      addMessage("Session ended. Refresh to start again.");
  }
}

// PDF Download
function downloadPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const estimateText = `
Tile Estimate Summary

Tile Type: ${data.type || "Not specified"}
Area: ${data.areaSqFt?.toFixed(2) || "N/A"} sq.ft
Tile Size: ${data.tileSize || "N/A"} mm x ${data.tileSize || "N/A"} mm
Tiles Needed: ${data.totalTiles || "N/A"}
Boxes Needed: ${data.totalBoxes || "N/A"}

Thank you for using the Tile Calculator Chatbot!
`;
  doc.setFontSize(14);
  doc.text(estimateText, 10, 20);
  doc.save("tile-estimate.pdf");
}

window.onload = () => {
  addMessage(t("welcome"));
  setTimeout(() => nextStep(""), 1000);
};
