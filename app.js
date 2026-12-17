
"use strict";

/* ==================================
   SPEAK ENGLISH DAILY
   5000 WORD VOCABULARY SYSTEM
================================== */

const questions = [
 {topic:"Daily routine",q:"What do you do every morning after waking up?",hi:"सुबह उठने के बाद आप क्या करते हैं?",ex:"I wake up at 6 AM and then I exercise."},
 {topic:"Your family",q:"Can you tell me about your family?",hi:"क्या आप मुझे अपने परिवार के बारे में बता सकते हैं?",ex:"There are four members in my family."},
 {topic:"Your work",q:"What do you do, and where do you work?",hi:"आप क्या काम करते हैं और कहाँ काम करते हैं?",ex:"I work in a manufacturing company."},
 {topic:"Your goals",q:"Why do you want to improve your English?",hi:"आप अपनी अंग्रेज़ी क्यों सुधारना चाहते हैं?",ex:"I want to improve my English to get a good job."},
 {topic:"Free time",q:"What do you like to do in your free time?",hi:"आप खाली समय में क्या करना पसंद करते हैं?",ex:"I like listening to music in my free time."},
 {topic:"Yesterday",q:"What did you do yesterday?",hi:"आपने कल क्या किया?",ex:"Yesterday, I went to work and studied English."},
 {topic:"Food",q:"What is your favourite food and why?",hi:"आपका पसंदीदा खाना क्या है और क्यों?",ex:"My favourite food is rice because it is delicious."},
 {topic:"Future plans",q:"What are your plans for the future?",hi:"भविष्य के लिए आपकी क्या योजनाएँ हैं?",ex:"I will improve my skills and find a good job."}
];

const $ = id => document.getElementById(id);

let index = 0;
let attempts = Number(localStorage.getItem("attempts") || 0);

let days = [];
try {
  days = JSON.parse(localStorage.getItem("days") || "[]");
  if (!Array.isArray(days)) days = [];
} catch(e) {
  days = [];
}

/* ==================================
   SPEAKING PRACTICE
================================== */

function render() {
  const x = questions[index % questions.length];

  $("topic").textContent = x.topic;
  $("question").textContent = x.q;
  $("translation").textContent = x.hi;
  $("example").textContent = x.ex;
  $("qCount").textContent = `Question ${index + 1}`;

  $("answer").value = "";
  $("feedback").classList.add("hidden");
  $("nextBtn").disabled = true;

  stats();
}

function stats() {
  $("done").textContent = attempts;
  $("streak").textContent = days.length;
  $("progressDone").textContent = attempts;
  $("progressStreak").textContent = days.length;

  $("level").textContent =
    attempts >= 100 ? "Advanced" :
    attempts >= 30 ? "Intermediate" : "Beginner";
}

function speak(word) {
  if (!("speechSynthesis" in window)) {
    alert("Voice playback is not supported in this browser.");
    return;
  }

  speechSynthesis.cancel();

  const u = new SpeechSynthesisUtterance(word);
  u.lang = "en-US";
  u.rate = 0.8;

  speechSynthesis.speak(u);
}

$("listenQ").onclick = () =>
  speak(questions[index % questions.length].q);

$("listenEx").onclick = () =>
  speak(questions[index % questions.length].ex);

$("checkBtn").onclick = () => {
  const answer = $("answer").value.trim();

  if (!answer) {
    $("feedback").textContent = "पहले अपना जवाब लिखें या बोलें।";
    $("feedback").classList.remove("hidden");
    return;
  }

  attempts++;
  localStorage.setItem("attempts", attempts);

  const today = new Date().toLocaleDateString("en-CA");

  if (!days.includes(today)) {
    days.push(today);
    localStorage.setItem("days", JSON.stringify(days));
  }

  const count = answer.split(/\s+/).filter(Boolean).length;

  let message =
    `अच्छा प्रयास! आपने ${count} words लिखे हैं।\n\n` +
    "ध्यान दें:\n" +
    "• Sentence की शुरुआत Capital letter से करें।\n" +
    "• अंत में Full stop लगाएँ।\n" +
    "• Subject और Verb का सही उपयोग करें।\n\n" +
    `आपका जवाब: ${answer}`;

  if (!/[.!?]$/.test(answer)) {
    message += "\n\nTip: वाक्य के अंत में punctuation लगाएँ।";
  }

  $("feedback").textContent = message;
  $("feedback").classList.remove("hidden");

  $("nextBtn").disabled = false;
  stats();
};

$("nextBtn").onclick = () => {
  index++;
  render();
};

$("copyBtn").onclick = async () => {
  const q = questions[index % questions.length].q;
  const a = $("answer").value.trim();

  if (!a) {
    alert("पहले अपना जवाब लिखें।");
    return;
  }

  const prompt =
    `I am learning English. Correct my answer. ` +
    `Explain my grammar mistakes in simple Hindi. ` +
    `Give a natural corrected sentence and ask one next question. ` +
    `Question: ${q} My answer: ${a}`;

  try {
    await navigator.clipboard.writeText(prompt);
    alert("Prompt copied! इसे ChatGPT में paste करें।");
  } catch(e) {
    prompt("Copy this prompt:", prompt);
  }
};

$("micBtn").onclick = () => {
  const SR = window.SpeechRecognition ||
             window.webkitSpeechRecognition;

  if (!SR) {
    $("micStatus").textContent =
      "Chrome browser में कोशिश करें या जवाब टाइप करें।";
    return;
  }

  const recognition = new SR();
  recognition.lang = "en-US";
  recognition.interimResults = false;

  recognition.onstart = () => {
    $("micStatus").textContent = "Listening... English में बोलिए।";
  };

  recognition.onresult = e => {
    const result = e.results[0][0].transcript;
    $("answer").value +=
      ($("answer").value ? " " : "") + result;

    $("micStatus").textContent = "आपका जवाब लिख दिया गया है।";
  };

  recognition.onerror = () => {
    $("micStatus").textContent =
      "आवाज़ पहचानने में समस्या हुई। दोबारा कोशिश करें।";
  };

  recognition.start();
};

/* ==================================
   TAB NAVIGATION
================================== */

document.querySelectorAll(".tab").forEach(button => {
  button.onclick = () => {
    document.querySelectorAll(".tab,.panel").forEach(el =>
      el.classList.remove("active")
    );

    button.classList.add("active");
    $(button.dataset.tab).classList.add("active");
  };
});

/* ==================================
   5000 WORD VOCABULARY
================================== */

const DICTIONARY_URL =
 "https://raw.githubusercontent.com/bdrillard/english-hindi-dictionary/master/English-Hindi%20Dictionary.csv";

const categories = {
  "Daily Use": `
    wake up sleep eat drink go come walk run read write
    speak listen talk learn study understand know think
    want need like love help make take give get keep
    start stop finish open close clean wash cook buy sell
    ask answer tell say see look watch hear feel use
    try work play live stay wait meet call bring send
    morning evening night today tomorrow yesterday always
    usually sometimes never often quickly slowly together
  `,

  "Verbs": `
    accept achieve add admire advise agree allow answer
    arrive ask bake become begin believe borrow break
    build call carry catch change choose clean climb
    collect compare complete cook create dance decide
    deliver describe develop die discover discuss draw
    drive earn educate encourage enjoy enter explain
    fail fall feed fight fill find fly follow forget
    forgive form gain gather grow happen hate hear
    imagine improve include increase invite join jump
    keep kill knock laugh lead learn leave lend lift
    listen lose manage marry mean measure meet mention
    move need notice offer order organize paint pass
    pay perform pick plan prepare present prevent produce
    promise protect prove pull push put reach receive
    remember remove repair repeat reply report rest return
    ride rise save search seem sell serve share shine
    show shut sing sit solve spend stand start stay
    steal study succeed suffer suggest supply support
    suppose swim take teach tell thank throw touch travel
    treat try turn understand use visit wait wake walk
    want wash watch wear win wish wonder worry write
  `,

  "Adjectives": `
    able active beautiful big brave bright busy careful
    cheap clean clear clever comfortable common confident
    correct creative dangerous dark deep different difficult
    easy excellent expensive famous fast favourite fine
    free friendly full funny good great happy hard healthy
    helpful honest hot important intelligent interesting kind
    large late lazy light little long loud lucky modern
    natural necessary new nice old poor popular powerful
    practical pretty quick quiet ready rich safe same
    serious short simple slow small smart strong successful
    sweet tall thin tired true useful weak wealthy
    wonderful young angry afraid excited nervous calm sad
  `,

  "Fruits & Vegetables": `
    apple banana mango orange grapes guava papaya pineapple
    watermelon muskmelon lemon coconut strawberry blueberry
    cherry peach pear plum kiwi pomegranate avocado
    carrot potato tomato onion garlic ginger radish spinach
    cabbage cauliflower broccoli cucumber pumpkin brinjal
    eggplant ladyfinger okra peas beans beetroot turnip
    bitter gourd bottle gourd ridge gourd sweet potato
    capsicum lettuce celery mushroom corn coriander mint
    chilli capsicum zucchini
  `,

  "Food & Kitchen": `
    rice wheat bread butter cheese milk curd yogurt cream
    sugar salt flour oil water tea coffee juice soup
    breakfast lunch dinner snack biscuit cake chocolate
    egg meat chicken fish mutton potato curry salad
    vegetable fruit spice pepper turmeric cumin kitchen
    plate bowl cup glass spoon fork knife pan pot stove
    refrigerator oven bottle jar container recipe meal
    taste flavour sweet sour bitter spicy delicious
  `,

  "Body Parts": `
    body head hair face eye ear nose mouth lip tooth
    teeth tongue neck shoulder arm elbow hand finger thumb
    chest stomach back waist leg knee foot feet toe skin
    heart brain blood bone muscle lung liver kidney
    forehead cheek chin eyebrow eyelash nail wrist ankle
    throat shoulder palm heel
  `,

  "Education": `
    school college university student teacher principal
    classroom book notebook pen pencil paper lesson subject
    mathematics science history geography English Hindi
    grammar vocabulary dictionary examination exam test
    question answer result mark grade degree certificate
    homework project assignment library laboratory knowledge
    education learning course chapter paragraph sentence
    spelling pronunciation reading writing speaking listening
  `,

  "Job & Office": `
    job work office company employee employer manager
    director engineer operator supervisor worker staff
    interview resume salary income meeting customer client
    business factory industry production machine department
    team colleague training skill experience promotion
    application career profession responsibility target
    attendance shift leave permission report document
    computer email presentation deadline task project
  `,

  "Technology": `
    computer laptop mobile phone smartphone internet website
    application software hardware keyboard mouse screen
    monitor printer scanner camera speaker microphone
    charger battery cable network password username
    browser search engine data file folder download upload
    digital online offline website program coding technology
    artificial intelligence robot machine server storage
    memory processor device tablet smartphone
  `,

  "Travel": `
    travel journey trip tourism tourist hotel room airport
    railway station train bus car taxi bicycle motorcycle
    airplane flight ticket passport visa luggage suitcase
    road highway bridge traffic driver passenger map
    direction destination village city country railway
    platform reservation booking vehicle transport fuel
    petrol diesel distance arrival departure
  `,

  "Emotions": `
    happy sad angry afraid excited nervous calm worried
    confused surprised shocked love hate joy happiness
    sadness anger fear confidence courage hope trust
    respect kindness patience jealousy pride shame guilt
    stress tension peace comfort disappointment loneliness
    sympathy sympathy excitement pleasure sorrow
  `,

  "Nature & Animals": `
    nature environment earth sky sun moon star cloud rain
    river lake sea ocean mountain hill forest tree flower
    grass leaf root soil stone rock sand air wind fire
    animal bird dog cat cow buffalo goat sheep horse
    lion tiger elephant monkey deer rabbit snake fish
    butterfly bee ant mosquito eagle parrot pigeon
    weather season summer winter spring autumn
  `,

  "Home & Family": `
    home house family father mother brother sister son
    daughter husband wife uncle aunt cousin grandfather
    grandmother parents children baby child relative
    room bedroom bathroom kitchen garden door window
    wall floor roof ceiling furniture table chair bed
    sofa cupboard shelf mirror fan light switch key lock
    blanket pillow towel soap bucket brush clothes
  `
};

const categoryNames = [
  "Daily Use","Verbs","Nouns","Adjectives",
  "Fruits & Vegetables","Food & Kitchen","Body Parts",
  "Education","Job & Office","Technology","Travel",
  "Emotions","Nature & Animals","Home & Family","Other"
];

const categorySets = {};

Object.entries(categories).forEach(([name, words]) => {
  categorySets[name] = new Set(
    words.toLowerCase().split(/\s+/).filter(Boolean)
  );
});

let allWords = [];
let filteredWords = [];
let wordPage = 0;
const WORDS_PER_PAGE = 10;

function findCategory(word) {
  const w = word.toLowerCase();

  for (const [category, set] of Object.entries(categorySets)) {
    if (set.has(w)) return category;
  }

  // Basic fallback classification for dictionary words
  if (/(tion|ment|ness|ity|ship|er|or|ance|ence)$/.test(w))
    return "Nouns";

  if (/(ful|less|ous|able|ible|ive|al|ic|ish|y)$/.test(w))
    return "Adjectives";

  if (/(ing|ed|ize|ise|ify)$/.test(w))
    return "Verbs";

  return "Other";
}

/* CSV parser supporting quoted commas */

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];

    if (c === '"' && text[i + 1] === '"' && quoted) {
      cell += '"';
      i++;
    } else if (c === '"') {
      quoted = !quoted;
    } else if (c === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((c === "\n" || c === "\r") && !quoted) {
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";

      if (c === "\r" && text[i + 1] === "\n") i++;
    } else {
      cell += c;
    }
  }

  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);

  return rows;
}

/* Find English and Hindi columns */

function convertRows(rows) {
  if (!rows.length) return [];

  const headers = rows[0].map(x => x.toLowerCase());

  let englishCol = headers.findIndex(x =>
    /english|word|headword/.test(x)
  );

  let hindiCol = headers.findIndex(x =>
    /hindi|meaning|translation/.test(x)
  );

  if (englishCol < 0) englishCol = 0;
  if (hindiCol < 0) hindiCol = 1;

  const first = rows[0][englishCol] || "";
  const hasHeader = /english|word|headword/i.test(first);

  return rows.slice(hasHeader ? 1 : 0).map(row => ({
    word: (row[englishCol] || "").trim(),
    meaning: (row[hindiCol] || "").trim()
  }));
}

/* Load 5000 words */

async function loadVocabulary() {
  const box = $("words");
  const count = $("wordCount");

  box.textContent = "शब्द लोड हो रहे हैं...";

  try {
    const response = await fetch(DICTIONARY_URL);

    if (!response.ok) throw new Error("Dictionary unavailable");

    const csv = await response.text();
    const rows = parseCSV(csv);
    const dictionary = convertRows(rows);

    const unique = new Map();

    dictionary.forEach(item => {
      const word = item.word;
      const meaning = item.meaning;

      if (
        /^[a-zA-Z][a-zA-Z -]*$/.test(word) &&
        meaning &&
        !unique.has(word.toLowerCase())
      ) {
        unique.set(word.toLowerCase(), {
          word,
          meaning,
          category: findCategory(word)
        });
      }
    });

    allWords = [...unique.values()]
      .sort((a,b) => a.word.localeCompare(b.word))
      .slice(0,5000);

    if (!allWords.length) throw new Error("No words found");

    $("wordCategory").value = "All";
    $("wordSearch").value = "";

    applyWordFilters();

    count.textContent =
      `${allWords.length} unique words loaded.`;

  } catch(error) {
    console.error(error);
    box.textContent = "Vocabulary load नहीं हो पाई। Internet check करें।";
    count.textContent = "Dictionary download failed.";
  }
}

/* Search and category filter */

function applyWordFilters() {
  const category = $("wordCategory").value;
  const search = $("wordSearch").value.trim().toLowerCase();

  filteredWords = allWords.filter(item => {
    const matchesCategory =
      category === "All" || item.category === category;

    const matchesSearch =
      item.word.toLowerCase().includes(search) ||
      item.meaning.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  wordPage = 0;
  showWords();
}

/* Show 10 words */

function showWords() {
  const box = $("words");
  box.innerHTML = "";

  const start = wordPage * WORDS_PER_PAGE;
  const current = filteredWords.slice(
    start, start + WORDS_PER_PAGE
  );

  current.forEach((item, i) => {
    const card = document.createElement("article");
    card.className = "word";

    const title = document.createElement("b");
    title.textContent = `${start + i + 1}. ${item.word}`;

    const meaning = document.createElement("span");
    meaning.textContent = item.meaning;

    const category = document.createElement("small");
    category.textContent = item.category;

    const example = document.createElement("span");
    example.textContent =
      `Example: I use "${item.word}" in daily English.`;

    const audio = document.createElement("button");
    audio.textContent = "🔊 Listen";
    audio.onclick = () => speak(item.word);

    card.append(title, meaning, category, example, audio);
    box.appendChild(card);
  });

  const totalPages = Math.ceil(
    filteredWords.length / WORDS_PER_PAGE
  );

  $("wordPage").textContent =
    `Page ${filteredWords.length ? wordPage + 1 : 0} / ${totalPages}`;

  $("wordCount").textContent =
    `${filteredWords.length} words found`;

  $("prevWords").disabled = wordPage === 0;
  $("nextWords").disabled =
    wordPage + 1 >= totalPages;
}

$("wordSearch").addEventListener("input", applyWordFilters);
$("wordCategory").addEventListener("change", applyWordFilters);

$("nextWords").onclick = () => {
  if ((wordPage + 1) * WORDS_PER_PAGE < filteredWords.length) {
    wordPage++;
    showWords();
  }
};

$("prevWords").onclick = () => {
  if (wordPage > 0) {
    wordPage--;
    showWords();
  }
};

/* ==================================
   GRAMMAR QUIZ
================================== */

document.querySelectorAll(".choice").forEach(button => {
  button.onclick = () => {
    $("quizFeedback").textContent =
      button.dataset.correct === "true"
      ? "सही जवाब! He के साथ plays होगा।"
      : "फिर कोशिश करें। He के साथ verb में s/es लगता है।";
  };
});

/* ==================================
   RESET PROGRESS
================================== */

$("resetBtn").onclick = () => {
  if (confirm("क्या आप अपनी practice progress reset करना चाहते हैं?")) {
    attempts = 0;
    days = [];

    localStorage.removeItem("attempts");
    localStorage.removeItem("days");

    stats();
  }
};

/* ==================================
   INSTALL APP
================================== */

let deferred;

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferred = e;
  $("installBtn").classList.remove("hidden");
});

$("installBtn").onclick = async () => {
  if (deferred) {
    deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    $("installBtn").classList.add("hidden");
  } else {
    alert("Chrome menu ⋮ में Add to Home screen चुनें।");
  }
};

/* ==================================
   SERVICE WORKER
================================== */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch(error => console.log(error));
  });
}

/* START APPLICATION */

render();
stats();
loadVocabulary();
