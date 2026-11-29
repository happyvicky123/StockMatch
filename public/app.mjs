import { applyTranscript, createDelivery, deliveryReview, orderedQuantity, products, updateOrderedQuantities } from "./parser.mjs";
import { tamilClips } from "./tamil-voice.mjs";

const byId = id => document.getElementById(id);
const mic = byId("mic");
const micLabel = byId("mic-label");
const voiceStatus = byId("voice-status");
const finishTurn = byId("finish-turn");
const liveTranscript = byId("live-transcript");
const heard = byId("heard");
const reply = byId("reply");
const historyList = byId("history");
const historyEmpty = byId("history-empty");
const replay = byId("replay");
const startDelivery = byId("start-delivery");
const playbackStatus = byId("playback-status");
const draft = byId("draft");
const draftStatus = byId("draft-status");
const share = byId("share");
const manual = byId("manual");
const inputForm = byId("input-form");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const standalone = window.location?.protocol === "file:";
const orderRows = byId("order-rows");
const orderScroll = byId("order-scroll");
const orderHead = orderScroll.querySelector("thead");
const desktopOrder = window.matchMedia("(min-width: 761px)");
const editOrder = byId("edit-order");
const orderEditor = byId("order-editor");
const orderError = byId("order-error");
const orderFields = byId("order-fields");
const displayNames = {
  milk: "பால் / Milk",
  biscuit: "பிஸ்கட் / Biscuits",
  rice: "அரிசி / Rice",
  sugar: "சர்க்கரை / Sugar",
  eggs: "முட்டை / Eggs",
  soap: "சோப்பு / Soap",
};
const quantityInputs = Object.entries(products).map(([key, item]) => {
  const label = document.createElement("label");
  label.textContent = displayNames[key] ?? item.label;
  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.step = "1";
  input.required = true;
  label.append(input);
  orderFields.append(label);
  return [key, input];
});
const rows = Object.entries(products).map(([key, item]) => {
  const row = document.createElement("tr");
  row.dataset.product = key;
  const title = document.createElement("th");
  title.scope = "row";
  title.textContent = displayNames[key] ?? item.label;
  const unit = document.createElement("small");
  unit.textContent = item.unit;
  title.append(unit);
  row.append(title);
  const ordered = row.insertCell();
  ordered.textContent = item.ordered;
  for (const kind of ["received", "missing", "extra", "damaged"]) {
    const cell = row.insertCell();
    cell.dataset.count = kind;
    cell.textContent = "—";
  }
  orderRows.append(row);
  return row;
});
const initialReply = reply.textContent;
const idleStatus = SpeechRecognition
  ? "Mic ready. Tap to speak."
  : "Browser speech input is unavailable. Use the text fallback with Wispr Flow.";

let delivery = createDelivery();
let awaitingDamage;
let lastProduct;
let recognition;
let voiceRun;
let restartTimer;
let recognitionTimer;
let readyTimer;
let playback;
let ignoreUntil = 0;
let autoApplyTimer;

function followOrder(updatedProduct) {
  if (desktopOrder.matches) {
    const room = window.innerHeight - orderScroll.getBoundingClientRect().top - 16;
    orderScroll.style.setProperty("--order-room", `${Math.max(112, room)}px`);
  }
  const key = awaitingDamage ?? Object.keys(delivery.items).find(key => delivery.items[key].received === null);
  for (const row of rows) {
    if (row.dataset.product === key) row.setAttribute("aria-current", "true");
    else row.removeAttribute("aria-current");
  }
  const next = rows.find(row => row.dataset.product === key);
  const updated = rows.find(row => row.dataset.product === updatedProduct);
  const active = updated ?? next;
  if (!active || orderScroll.scrollHeight <= orderScroll.clientHeight) return;

  let { top, bottom } = active.getBoundingClientRect();
  const viewport = orderScroll.getBoundingClientRect();
  const headerBottom = viewport.top + orderHead.offsetHeight;
  if (updated && next && updated !== next) {
    const nextBounds = next.getBoundingClientRect();
    const combinedTop = Math.min(top, nextBounds.top);
    const combinedBottom = Math.max(bottom, nextBounds.bottom);
    if (combinedBottom - combinedTop <= viewport.bottom - headerBottom) {
      top = combinedTop;
      bottom = combinedBottom;
    }
  }
  if (top < headerBottom) orderScroll.scrollTop += top - headerBottom;
  else if (bottom > viewport.bottom) orderScroll.scrollTop += bottom - viewport.bottom;
}

followOrder();
window.addEventListener("resize", () => followOrder(lastProduct));

function updateShareLink() {
  const message = draft.value.trim();
  if (message) {
    share.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
  } else {
    share.removeAttribute("href");
  }
}

function render() {
  for (const row of rows) {
    const key = row.dataset.product;
    const item = delivery.items[key];
    const ordered = orderedQuantity(delivery, key);
    row.cells[1].textContent = ordered;
    const counts = {
      received: item.received,
      missing: item.received === null ? null : Math.max(0, ordered - item.received),
      extra: item.received === null ? null : Math.max(0, item.received - ordered),
      damaged: item.received === null ? null : item.damaged,
    };
    for (const [key, count] of Object.entries(counts)) {
      const cell = row.querySelector(`[data-count="${key}"]`);
      cell.textContent = count ?? "—";
      cell.classList.toggle("flag", key !== "received" && count > 0);
    }
  }

  const hasDraft = delivery.draft !== null;
  const hasCount = Object.values(delivery.items).some(item => item.received !== null);
  byId("order-status").textContent = hasDraft ? "Confirmed" : hasCount ? "In progress" : "Awaiting count";
  byId("draft-hint").hidden = hasDraft;
  byId("draft-panel").hidden = !hasDraft;
  draft.value = delivery.draft ?? "";
  draftStatus.textContent = "";
  updateShareLink();
}

function readAloud(message, done = () => {}) {
  playback?.pause();
  playbackStatus.textContent = "";
  const audio = new Audio();
  playback = audio;
  let objectUrl;
  const finish = (status = "") => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    if (playback !== audio) return;
    playback = undefined;
    playbackStatus.textContent = status;
    done();
  };
  audio.onended = () => finish();
  audio.onerror = () => finish("Audio couldn't play. The full reply is shown above.");
  const key = recordedReply(message);
  const play = source => {
    if (playback !== audio) return finish();
    audio.src = source;
    audio.play().catch(() => finish("Audio couldn't play. Try Read aloud again."));
  };
  if (key === "sample-review") {
    audio.onended = () => {
      audio.onended = () => finish();
      play(tamilClips.verify);
    };
  }
  if (key) return play(tamilClips[key]);
  if (standalone) return finish("This reply needs dynamic StockMatch audio. Open StockMatch through its configured local server to hear it.");

  playbackStatus.textContent = "Generating StockMatch audio…";
  fetch("/voice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: message }),
    signal: AbortSignal.timeout(12000),
  }).then(async response => {
    if (response.status === 503) return finish("Dynamic StockMatch audio is not configured. The full reply is shown above.");
    if (!response.ok) return finish("StockMatch audio is unavailable right now. The full reply is shown above.");
    objectUrl = URL.createObjectURL(await response.blob());
    if (playback === audio) playbackStatus.textContent = "Playing StockMatch audio…";
    play(objectUrl);
  }).catch(() => finish("StockMatch audio is unavailable right now. The full reply is shown above."));
}

const milkCorrectionReply = "ஆ, சரி. பால் எட்டு packet-ன்னு மாத்திட்டேன். அடுத்து biscuit, எத்தனை box வந்துச்சு?";

function recordedReply(message) {
  for (const [key, item] of Object.entries(products)) {
    if (message === `${item.label} count சொல்லுங்க.`) return `pending-${key}`;
  }
  if (message === initialReply) return "pending-milk";
  if (message === milkCorrectionReply) return "milk-corrected";
  if (message === "பால் பாக்கெட் எத்தனை டேமேஜ்? எண்ணிக்கை மட்டும் சொல்லுங்க.") return "milk";
  if (message === "பிஸ்கட் பாக்ஸ் எத்தனை டேமேஜ்? எண்ணிக்கை மட்டும் சொல்லுங்க.") return "biscuit-clarify";
  if (message === "எந்தப் பொருளைப் பத்தி சொல்றீங்க? பேரையும் எண்ணிக்கையையும் சொல்லுங்க.") return "repeat-item";
  if (message === "சரியா?") return "verify";
  if (message === "Supplier message தயார்.") return "confirmed";
  if (message === "பால் 2 packet குறைவா வந்திருக்கு. வந்த 5 Biscuit box-ல 1 damage. சர்க்கரை 1 பாக்கெட் கூடுதலா வந்திருக்கு. சரியா?") {
    return "demo-review";
  }
  if (/^பால் 2 packet குறைவா வந்திருக்கு\. வந்த \d+ Biscuit box-ல 1 damage\. சர்க்கரை 1 பாக்கெட் கூடுதலா வந்திருக்கு\. சரியா\?$/u.test(message)) {
    return "sample-review";
  }
  return undefined;
}

function deliveryReply(previous, result) {
  return previous.items.milk.received === 9 &&
    result.delivery.items.milk.received === 8 &&
    result.lastProduct === "milk" &&
    result.reply === "Biscuit count சொல்லுங்க."
    ? milkCorrectionReply : result.reply;
}

function apply(text) {
  startDelivery.hidden = true;
  heard.textContent = text;
  const result = applyTranscript(delivery, text, awaitingDamage, lastProduct);
  const updatedProduct = result.delivery !== delivery ? result.lastProduct : undefined;
  const appReply = deliveryReply(delivery, result);
  awaitingDamage = result.awaitingDamage;
  lastProduct = result.lastProduct;
  if (result.delivery !== delivery) {
    delivery = result.delivery;
    render();
  }
  reply.textContent = appReply;
  followOrder(updatedProduct);
  const turn = document.createElement("li");
  turn.className = "history-turn";
  for (const [speaker, message] of [["You", text], ["StockMatch", appReply]]) {
    const bubble = document.createElement("div");
    const label = document.createElement("strong");
    const content = document.createElement("p");
    label.textContent = speaker;
    content.lang = "ta";
    content.textContent = message;
    bubble.append(label, content);
    turn.append(bubble);
  }
  const nearEnd = historyList.scrollHeight - historyList.scrollTop - historyList.clientHeight < 32;
  historyList.append(turn);
  historyList.hidden = false;
  historyEmpty.hidden = true;
  if (nearEnd) historyList.scrollTop = historyList.scrollHeight;
  return appReply;
}

function setVoiceState(state, status) {
  const listening = state !== "idle";
  mic.setAttribute("aria-pressed", String(listening));
  micLabel.textContent = listening ? "Stop listening" : "Start listening";
  finishTurn.hidden = state !== "listening" && state !== "finishing";
  finishTurn.disabled = state !== "listening";
  liveTranscript.hidden = true;
  voiceStatus.textContent = status;
}

const voiceErrors = {
  "not-allowed": "Microphone permission denied. Allow it in your browser or use the text fallback.",
  "service-not-allowed": "The browser blocked speech recognition. Use the text fallback.",
  "audio-capture": "No microphone found. Connect one or use the text fallback.",
  "network": "Speech service is unreachable. Try again or use Wispr Flow in the text fallback.",
};

mic.disabled = !SpeechRecognition;
setVoiceState("idle", idleStatus);
finishTurn.addEventListener("click", () => {
  if (!recognition || finishTurn.disabled) return;
  setVoiceState("finishing", "Finishing this turn…");
  recognition.stop();
});

mic.addEventListener("click", () => {
  if (voiceRun) {
    stopListening();
    voiceStatus.textContent = idleStatus;
    return;
  }

  voiceRun = { missedTurns: 0 };
  listen(voiceRun);
});

function listen(run) {
  if (voiceRun !== run) return;
  const session = new SpeechRecognition();
  session.lang = "ta-IN";
  session.interimResults = true;
  session.continuous = standalone;
  recognition = session;
  setVoiceState("starting", "Starting microphone…");
  let spokenReply;
  let error;
  const watch = delay => {
    clearTimeout(recognitionTimer);
    recognitionTimer = setTimeout(() => {
      if (recognition !== session) return;
      stopListening();
      voiceStatus.textContent = delay === 25000
        ? "Listening paused after inactivity. Counts are saved. Tap Start listening to continue."
        : "Chrome did not return a transcript. Counts are saved. Tap Start listening and repeat the last line.";
    }, delay);
  };

  session.onstart = () => {
    if (recognition !== session) return;
    setVoiceState("listening", "Listening… say a count, correction, or confirmation.");
    watch(25000);
  };
  session.onspeechstart = () => {
    if (recognition === session && !playback && performance.now() >= ignoreUntil) watch(20000);
  };
  session.onspeechend = () => {
    if (recognition === session && !playback && performance.now() >= ignoreUntil) watch(6000);
  };

  session.onresult = event => {
    if (recognition !== session) return;
    if (standalone && (playback || performance.now() < ignoreUntil)) return;
    const changed = Array.from(event.results).slice(event.resultIndex ?? 0);
    const interim = changed.filter(result => result.isFinal === false)
      .map(result => result[0].transcript).join(" ").trim();
    liveTranscript.textContent = interim;
    liveTranscript.hidden = !interim;
    const text = changed.filter(result => result.isFinal !== false)
      .map(result => result[0].transcript).join(" ").trim();
    if (text) {
      clearTimeout(recognitionTimer);
      run.missedTurns = 0;
      spokenReply = apply(text);
      if (standalone) {
        if (delivery.draft !== null) {
          stopListening();
          voiceStatus.textContent = "Delivery confirmed. Microphone stopped.";
          readAloud(spokenReply);
        } else {
          setVoiceState("replying", "StockMatch is speaking…");
          readAloud(spokenReply, () => {
            if (recognition !== session) return;
            ignoreUntil = performance.now() + 400;
            readyTimer = setTimeout(() => {
              if (recognition !== session || voiceRun !== run) return;
              setVoiceState("listening", "Still listening… you can speak now.");
              watch(25000);
            }, 400);
          });
        }
      } else {
        watch(6000);
      }
    }
  };

  session.onerror = event => {
    if (recognition !== session) return;
    error = event.error;
  };

  session.onend = () => {
    if (recognition !== session) return;
    clearTimeout(recognitionTimer);
    clearTimeout(readyTimer);
    recognition = undefined;
    if (error && !["no-speech", "aborted"].includes(error)) {
      stopListening();
      voiceStatus.textContent = voiceErrors[error] ?? "Speech input failed. Try again or use the text fallback.";
      return;
    }
    if (standalone) {
      const confirmed = spokenReply && delivery.draft !== null;
      stopListening();
      voiceStatus.textContent = confirmed ? "Delivery confirmed. Microphone stopped."
        : spokenReply ? "Turn saved. Tap Start listening for the next turn."
        : "Chrome returned no transcript. Try Start listening again or use the text fallback.";
      return;
    }
    if (spokenReply && delivery.draft !== null) {
      stopListening();
      voiceStatus.textContent = "Delivery confirmed. Microphone stopped.";
      readAloud(spokenReply);
      return;
    }
    if (!spokenReply && ++run.missedTurns >= 5) {
      stopListening();
      voiceStatus.textContent = "Paused after several quiet turns. Tap Start listening to continue.";
      return;
    }
    const resume = () => {
      if (voiceRun !== run) return;
      restartTimer = setTimeout(() => listen(run), 500);
    };
    setVoiceState("replying", spokenReply ? "Reading back…" : "Listening will resume…");
    if (spokenReply) readAloud(spokenReply, resume);
    else resume();
  };

  try {
    watch(25000);
    session.start();
  } catch {
    stopListening();
    voiceStatus.textContent = "Could not start the microphone. Try again or use the text fallback.";
  }
}

function stopListening() {
  voiceRun = undefined;
  clearTimeout(restartTimer);
  clearTimeout(recognitionTimer);
  clearTimeout(readyTimer);
  const session = recognition;
  recognition = undefined;
  session?.abort();
  playback?.pause();
  playback = undefined;
  playbackStatus.textContent = "";
  ignoreUntil = 0;
  setVoiceState("idle", idleStatus);
}

window.addEventListener("pagehide", stopListening);

replay.addEventListener("click", () => {
  stopListening();
  readAloud(reply.textContent);
});

startDelivery.addEventListener("click", () => {
  startDelivery.hidden = true;
  stopListening();
  manual.focus();
  readAloud(reply.textContent);
});

function scheduleDictationApply() {
  clearTimeout(autoApplyTimer);
  autoApplyTimer = setTimeout(() => {
    if (manual.value.trim()) inputForm.requestSubmit();
  }, 180);
}

manual.addEventListener("input", event => {
  const wholeTextInsertion = event.inputType === "insertText" && (event.data?.length ?? 0) > 1;
  if (!event.isComposing && (event.inputType === "insertFromPaste" || wholeTextInsertion)) {
    scheduleDictationApply();
  }
});

manual.addEventListener("keydown", event => {
  if (event.key === "Enter" && event.ctrlKey && !event.isComposing) {
    event.preventDefault();
    inputForm.requestSubmit();
  }
});

inputForm.addEventListener("submit", event => {
  event.preventDefault();
  clearTimeout(autoApplyTimer);
  const text = manual.value.trim();
  if (!text) return;
  stopListening();
  voiceStatus.textContent = "Applied transcript.";
  readAloud(apply(text));
  manual.value = "";
  manual.focus();
});

function closeOrderEditor() {
  orderEditor.hidden = true;
  orderError.textContent = "";
  editOrder.setAttribute("aria-expanded", "false");
}

editOrder.addEventListener("click", () => {
  if (!orderEditor.hidden) {
    closeOrderEditor();
    return;
  }
  stopListening();
  voiceStatus.textContent = idleStatus;
  for (const [key, input] of quantityInputs) input.value = orderedQuantity(delivery, key);
  orderEditor.hidden = false;
  editOrder.setAttribute("aria-expanded", "true");
  quantityInputs[0][1].focus();
});

byId("cancel-order").addEventListener("click", () => {
  closeOrderEditor();
  editOrder.focus();
});

orderEditor.addEventListener("submit", event => {
  event.preventDefault();
  const quantities = Object.fromEntries(quantityInputs.map(([key, input]) => [key, input.valueAsNumber]));
  let updated;
  try {
    updated = updateOrderedQuantities(delivery, quantities);
  } catch (error) {
    orderError.textContent = error.message;
    return;
  }
  closeOrderEditor();
  editOrder.focus();
  if (updated === delivery) return;
  stopListening();
  delivery = updated;
  render();
  const allCounted = Object.values(delivery.items).every(item => item.received !== null);
  reply.textContent = allCounted ? deliveryReview(delivery) : "Order count-ஐ மாத்திட்டேன். வந்த count-ஐ தொடர்ந்து சொல்லுங்க.";
  voiceStatus.textContent = allCounted ? "Order updated. Review the new totals and confirm again." : "Order updated.";
});

byId("reset").addEventListener("click", () => {
  startDelivery.hidden = false;
  clearTimeout(autoApplyTimer);
  stopListening();
  closeOrderEditor();
  delivery = createDelivery();
  awaitingDamage = undefined;
  lastProduct = undefined;
  heard.textContent = "—";
  reply.textContent = initialReply;
  historyList.replaceChildren();
  historyList.hidden = true;
  historyEmpty.hidden = false;
  voiceStatus.textContent = idleStatus;
  manual.value = "";
  render();
  orderScroll.scrollTop = 0;
  followOrder();
});

draft.addEventListener("input", updateShareLink);
byId("copy").addEventListener("click", async () => {
  if (!draft.value.trim()) return;
  try {
    await navigator.clipboard.writeText(draft.value);
    draftStatus.textContent = "Draft copied.";
  } catch {
    draft.select();
    draftStatus.textContent = "Draft selected. Use your device’s Copy command.";
  }
});
