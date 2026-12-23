const cities = [
  "Москва", "Абакан", "Архангельск", "Астрахань", "Барнаул", "Белгород",
  "Брянск", "Владивосток", "Владикавказ", "Владимир", "Волгоград", "Вологда",
  "Воронеж", "Грозный", "Екатеринбург", "Иваново", "Ижевск", "Иркутск",
  "Казань", "Калининград", "Калуга", "Кемерово", "Киров", "Кострома",
  "Краснодар", "Красноярск", "Курган", "Курск", "Липецк", "Магадан",
  "Махачкала", "Мурманск", "Нальчик", "Нижний Новгород", "Новосибирск",
  "Омск", "Оренбург", "Орёл", "Пенза", "Пермь", "Псков", "Ростов-на-Дону",
  "Рязань", "Самара", "Санкт-Петербург", "Саранск", "Саратов", "Севастополь",
  "Симферополь", "Смоленск", "Сочи", "Ставрополь", "Сургут", "Тверь",
  "Томск", "Тула", "Тюмень", "Улан-Удэ", "Ульяновск", "Уфа", "Хабаровск",
  "Челябинск", "Чита", "Элиста", "Южно-Сахалинск", "Якутск", "Ярославль",
  "Баку", "Ереван", "Тбилиси", "Минск", "Киев", "Одесса", "Харьков",
  "Днепр", "Алматы", "Астана", "Ташкент", "Бишкек", "Душанбе", "Ашхабад",
  "Вена", "Прага", "Берлин", "Париж", "Рим", "Мадрид", "Лиссабон",
  "Лондон", "Дублин", "Осло", "Стокгольм", "Хельсинки", "Рига", "Вильнюс",
  "Токио", "Киото", "Пекин", "Шанхай", "Сеул", "Дели", "Мумбаи",
  "Бангкок", "Ханой", "Сингапур", "Дубай", "Каир", "Рабат"
];

const normalizedCities = cities.map((city) => ({
  name: city,
  key: normalizeCity(city)
}));

const $ = (selector) => document.querySelector(selector);
const form = $("#city-form");
const input = $("#city-input");
const historyElement = $("#history");
const messageElement = $("#message");
const submitButton = $("#submit-button");

let used = new Set();
let playerScore = 0;
let botScore = 0;
let round = 1;
let gameOver = false;

function normalizeCity(value) {
  return value
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^a-zа-я-]/g, "")
    .trim();
}

function lastLetter(value) {
  const letters = normalizeCity(value).replace(/[^а-я]/g, "");
  for (let index = letters.length - 1; index >= 0; index -= 1) {
    if (!"ъьый".includes(letters[index])) return letters[index];
  }
  return "";
}

function firstLetter(value) {
  const letters = normalizeCity(value).replace(/[^а-я]/g, "");
  return letters[0] || "";
}

function setMessage(text, isError = false) {
  messageElement.textContent = text;
  messageElement.classList.toggle("error", isError);
}

function addCity(city, owner) {
  used.add(normalizeCity(city));

  const card = document.createElement("article");
  card.className = `city-card ${owner}`;
  const name = document.createElement("strong");
  name.textContent = city;
  const label = document.createElement("span");
  label.textContent = owner === "player" ? "Вы" : "Соперник";
  card.append(name, label);
  historyElement.append(card);
  historyElement.scrollTop = historyElement.scrollHeight;
}

function updateScores() {
  $("#player-score").textContent = String(playerScore);
  $("#bot-score").textContent = String(botScore);
  $("#round-number").textContent = String(round);
}

function botMove(letter) {
  submitButton.disabled = true;
  setMessage("Соперник думает…");

  window.setTimeout(() => {
    const candidates = normalizedCities.filter((city) =>
      !used.has(city.key) &&
      (!letter || firstLetter(city.key) === letter)
    );

    submitButton.disabled = false;
    if (!candidates.length) {
      gameOver = true;
      setMessage("Соперник не нашёл хода — вы победили!");
      input.disabled = true;
      submitButton.disabled = true;
      playerScore += 1;
      updateScores();
      return;
    }

    const city = candidates[Math.floor(Math.random() * candidates.length)];
    addCity(city.name, "bot");
    botScore += 1;
    round += 1;
    updateScores();

    const nextLetter = lastLetter(city.name);
    setMessage(`Назовите город на букву «${nextLetter.toUpperCase()}»`);
  }, 650);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (gameOver) return;

  const spokenName = input.value.trim();
  if (!spokenName) return;

  const key = normalizeCity(spokenName);
  const city = normalizedCities.find((item) => item.key === key);

  if (!city) {
    setMessage("Этого города нет в списке — попробуйте другой", true);
    input.select();
    return;
  }

  if (used.has(city.key)) {
    setMessage("Этот город уже называли", true);
    input.select();
    return;
  }

  if (used.size > 0) {
    const previousCity = [...historyElement.querySelectorAll(".city-card strong")]
      .at(-1)
      .textContent;
    const requiredLetter = lastLetter(previousCity);
    if (firstLetter(city.key) !== requiredLetter) {
      setMessage(`Нужно назвать город на букву «${requiredLetter.toUpperCase()}»`, true);
      input.select();
      return;
    }
  }

  addCity(city.name, "player");
  playerScore += 1;
  updateScores();
  input.value = "";

  botMove(lastLetter(city.name));
});

$("#new-game").addEventListener("click", () => {
  used = new Set();
  playerScore = 0;
  botScore = 0;
  round = 1;
  gameOver = false;
  historyElement.replaceChildren();
  input.disabled = false;
  submitButton.disabled = false;
  input.value = "";
  updateScores();
  setMessage("Назовите первый город");
  input.focus();
});

input.focus();
