const questions=[
{topic:"Daily routine",q:"What do you do every morning after waking up?",hi:"सुबह उठने के बाद आप क्या करते हैं?",ex:"I wake up at 6 AM and then I exercise."},
{topic:"Your family",q:"Can you tell me about your family?",hi:"क्या आप मुझे अपने परिवार के बारे में बता सकते हैं?",ex:"There are four members in my family."},
{topic:"Your work",q:"What do you do, and where do you work?",hi:"आप क्या काम करते हैं और कहाँ काम करते हैं?",ex:"I work in a manufacturing company."},
{topic:"Your goals",q:"Why do you want to improve your English?",hi:"आप अपनी अंग्रेज़ी क्यों सुधारना चाहते हैं?",ex:"I want to improve my English to get a good job."},
{topic:"Free time",q:"What do you like to do in your free time?",hi:"आप खाली समय में क्या करना पसंद करते हैं?",ex:"I like listening to music in my free time."},
{topic:"Yesterday",q:"What did you do yesterday?",hi:"आपने कल क्या किया?",ex:"Yesterday, I went to work and studied English."},
{topic:"Food",q:"What is your favourite food and why?",hi:"आपका पसंदीदा खाना क्या है और क्यों?",ex:"My favourite food is rice because it is delicious."},
{topic:"Future plans",q:"What are your plans for the future?",hi:"भविष्य के लिए आपकी क्या योजनाएँ हैं?",ex:"I will improve my skills and find a good job."}
];
const vocab=[["Wake up","जागना"],["Exercise","व्यायाम करना"],["Improve","सुधारना"],["Learn","सीखना"],["Understand","समझना"],["Confident","आत्मविश्वासी"],["Practice","अभ्यास करना"],["Work","काम करना"],["Tomorrow","आने वाला कल"],["Usually","आमतौर पर"]];
let index=0,attempts=Number(localStorage.attempts||0),days=JSON.parse(localStorage.days||"[]"),answered=false;
const $=id=>document.getElementById(id);
function render(){let x=questions[index%questions.length];$("topic").textContent=x.topic;$("question").textContent=x.q;$("translation").textContent=x.hi;$("example").textContent=x.ex;$("qCount").textContent=`Question ${index+1}`;$("answer").value="";$("feedback").classList.add("hidden");$("nextBtn").disabled=true;answered=false;stats()}
function stats(){$("done").textContent=attempts;$("streak").textContent=days.length;$("progressDone").textContent=attempts;$("progressStreak").textContent=days.length}
function speak(t){if(!("speechSynthesis"in window)){alert("इस browser में voice playback उपलब्ध नहीं है।");return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang="en-US";speechSynthesis.speak(u)}
$("listenQ").onclick=()=>speak(questions[index%questions.length].q);$("listenEx").onclick=()=>speak(questions[index%questions.length].ex);
$("checkBtn").onclick=()=>{let a=$("answer").value.trim();if(!a){$("feedback").textContent="पहले अपना जवाब लिखें या microphone से बोलें।";$("feedback").className="feedback";$("feedback").classList.remove("hidden");return}
attempts++;localStorage.attempts=attempts;let today=new Date().toISOString().slice(0,10);if(!days.includes(today)){days.push(today);localStorage.days=JSON.stringify(days)}
let words=a.split(/\s+/).filter(Boolean);let msg=`आपने अच्छा प्रयास किया! आपने ${words.length} words लिखे हैं।\n\nध्यान दें:\n• Sentence की शुरुआत Capital letter से करें।\n• अंत में full stop लगाएँ।\n• Subject और verb का सही उपयोग करें।\n\nआपका जवाब: “${a}”\n\nबेहतर correction के लिए नीचे “ChatGPT से सुधार करवाएँ” दबाएँ।`;
if(!/[.!?]$/.test(a)){msg+="\n\nTip: वाक्य के अंत में full stop लगाना न भूलें।"}
$("feedback").textContent=msg;$("feedback").classList.remove("hidden");$("nextBtn").disabled=false;stats();answered=true};
$("nextBtn").onclick=()=>{index++;render()};
$("copyBtn").onclick=async()=>{let q=questions[index%questions.length].q,a=$("answer").value.trim();if(!a){alert("पहले अपना जवाब लिखें।");return}let p=`I am learning English. Please correct my answer. Explain my grammar mistakes in simple Hindi, give the natural corrected sentence, and ask me one next speaking question. Question: ${q} My answer: ${a}`;try{await navigator.clipboard.writeText(p);alert("Prompt copied! अब ChatGPT में paste करके भेजें।")}catch(e){prompt("इस prompt को copy करें:",p)}};
$("micBtn").onclick=()=>{let SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$("micStatus").textContent="आपके browser में speech-to-text support नहीं मिला। Chrome में कोशिश करें या जवाब टाइप करें।";return}let r=new SR();r.lang="en-US";r.interimResults=false;r.onstart=()=>$("micStatus").textContent="Listening... अब English में बोलिए।";r.onresult=e=>{$("answer").value+=( $("answer").value?" ":"")+e.results[0][0].transcript;$("micStatus").textContent="आपका जवाब लिख दिया गया है।"};r.onerror=()=>$("micStatus").textContent="आवाज़ पहचानने में समस्या हुई। दोबारा कोशिश करें।";r.onend=()=>{};r.start()};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active")});
$("words").innerHTML=vocab.map(([w,h])=>`<button class="word" data-word="${w}"><b>${w} 🔊</b><span>${h}</span></button>`).join("");document.querySelectorAll(".word").forEach(b=>b.onclick=()=>speak(b.dataset.word));
document.querySelectorAll(".choice").forEach(b=>b.onclick=()=>{$("quizFeedback").textContent=b.dataset.correct==="true"?"सही जवाब! “He” के साथ “plays” होगा।":"फिर कोशिश करें। He के साथ verb में s/es लगता है।"});
$("resetBtn").onclick=()=>{if(confirm("क्या आप अपनी practice progress reset करना चाहते हैं?")){attempts=0;days=[];localStorage.removeItem("attempts");localStorage.removeItem("days");stats()}};
let deferred;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;$("installBtn").classList.remove("hidden")});$("installBtn").onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$("installBtn").classList.add("hidden")}else alert("Chrome menu ⋮ में जाकर Add to Home screen चुनें।")};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();