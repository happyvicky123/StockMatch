const numbers = new Map([
  ["zero", 0], ["one", 1], ["two", 2], ["three", 3], ["four", 4],
  ["five", 5], ["six", 6], ["seven", 7], ["eight", 8], ["nine", 9], ["ten", 10],
  ["பூஜ்ஜியம்", 0], ["ஒரு", 1], ["ஒன்று", 1], ["ஒன்னு", 1], ["ஒண்ணு", 1],
  ["இரண்டு", 2], ["ரெண்டு", 2], ["ரண்டு", 2],
  ["மூன்று", 3], ["மூணு", 3], ["நான்கு", 4], ["நாலு", 4], ["ஐந்து", 5],
  ["அஞ்சு", 5], ["ஆறு", 6], ["ஏழு", 7], ["எட்டு", 8], ["ஒன்பது", 9], ["பத்து", 10],
  ["eleven", 11], ["twelve", 12], ["thirteen", 13], ["fourteen", 14], ["fifteen", 15],
  ["sixteen", 16], ["seventeen", 17], ["eighteen", 18], ["nineteen", 19], ["twenty", 20],
  ["பதினொன்று", 11], ["பதினோரு", 11], ["பதினோறு", 11],
  ["பன்னிரண்டு", 12], ["பன்னெண்டு", 12], ["பதிமூன்று", 13], ["பதிமூணு", 13],
  ["பதினான்கு", 14], ["பதினாலு", 14], ["பதினைந்து", 15], ["பதினஞ்சு", 15],
  ["பதினாறு", 16], ["பதினேழு", 17], ["பதினெட்டு", 18], ["பத்தொன்பது", 19], ["இருபது", 20],
  ["பதினொன்னு", 11], ["பதினொண்ணு", 11], ["பதினோன்னு", 11], ["pathinonnu", 11],
  ["பன்னண்டு", 12], ["பதிமூனு", 13], ["பதினாஞ்சு", 15], ["பத்தொம்பது", 19],
  ["ரெண்டே", 2], ["மூனு", 3], ["ஒம்பது", 9], ["எட்டே", 8],
  ["onnu", 1], ["rendu", 2], ["moonu", 3], ["naalu", 4], ["anju", 5],
  ["ரெணு", 2], ["இரண்டே", 2], ["மூணே", 3], ["நாலே", 4], ["அஞ்சே", 5],
  ["அய்ந்து", 5], ["பதினொன்னே", 11], ["பன்னிரெண்டு", 12],
  ["aaru", 6], ["ezhu", 7], ["ettu", 8], ["onbadhu", 9], ["pathu", 10],
  ["முப்பது", 30], ["நாற்பது", 40], ["நாப்பது", 40], ["ஐம்பது", 50], ["அம்பது", 50],
  ["அறுபது", 60], ["எழுபது", 70], ["எண்பது", 80], ["தொண்ணூறு", 90], ["நூறு", 100],
  ["இருவது", 20], ["இருவத்து", 20], ["பதினாறே", 16], ["பத்தோம்பது", 19],
  ["ombathu", 9], ["onbathu", 9], ["patthu", 10], ["padhinonnu", 11], ["pannendu", 12],
  ["ஒரே", 1], ["ஒண்ணே", 1], ["ஆறே", 6], ["ஏழே", 7], ["ஒம்பதே", 9],
  ["பத்னொன்னு", 11], ["பன்னெணு", 12], ["பதினாலே", 14], ["தொன்னூறு", 90],
  ["iruvathu", 20], ["muppathu", 30], ["naappathu", 40], ["ambathu", 50], ["nooru", 100],
]);
const compoundTens = new Map([
  ["இருபத்தி", 20], ["இருவத்தி", 20], ["இருபத்து", 20], ["இருவத்து", 20],
  ["முப்பத்தி", 30], ["முப்பத்து", 30], ["நாற்பத்தி", 40], ["நாற்பத்து", 40],
  ["நாப்பத்தி", 40], ["ஐம்பத்தி", 50], ["ஐம்பத்து", 50], ["அம்பத்தி", 50],
  ["அறுபத்தி", 60], ["அறுபத்து", 60], ["எழுபத்தி", 70], ["எழுபத்து", 70],
  ["எண்பத்தி", 80], ["எண்பத்து", 80], ["தொண்ணூத்தி", 90], ["தொண்ணூற்று", 90],
  ["நாப்பத்து", 40], ["அம்பத்து", 50], ["தொன்னூத்தி", 90], ["தொன்னூத்து", 90],
  ["iruvathi", 20], ["muppathi", 30], ["naappathi", 40], ["ambathi", 50],
]);

export const products = {
  milk: { label: "பால்", ordered: 10, unit: "packet", aliases: ["பால்", "பாலு", "milk", "மில்க்", "paal", "palu", "பால்பாக்கெட்", "பால்பாக்கெட்டு", "பால்பாக்கெட்டுகள்", "மில்க்பாக்கெட்"], stems: ["பால", "பால்"] },
  biscuit: { label: "Biscuit", ordered: 5, unit: "box", aliases: ["biscuit", "biscuits", "பிஸ்கட்", "பிஸ்கெட்", "பிஸ்கட்டு", "பிஸ்கெட்டு", "பிஸ்கட்ஸ்", "பிஸ்கெட்ஸ்", "பிஸ்கட்டுகள்", "பிஸ்கெட்டுகள்", "பிஸ்கட்பாக்ஸ்", "பிஸ்கெட்பாக்ஸ்"], stems: ["பிஸ்கட்ட", "பிஸ்கெட்ட", "பிஸ்கட்", "பிஸ்கெட்"] },
  rice: { label: "அரிசி", ordered: 5, unit: "மூட்டை", aliases: ["அரிசி", "அரிசீ", "arisi", "rice", "ரைஸ்", "அரிசிமூட்டை", "அரிசிமூட்டைகள்", "ரைஸ்பேக்"], stems: ["அரிசி", "அரிசிய", "அரிசிமூட்டைய"] },
  sugar: { label: "சர்க்கரை", ordered: 5, unit: "பாக்கெட்", aliases: ["சர்க்கரை", "சக்கரை", "சக்கர", "ஜீனி", "சீனி", "sakkarai", "sakkara", "sarkkarai", "seeni", "cheeni", "sugar", "சுகர்", "ஷுகர்", "வெள்ளைச்சீனி", "சீனிப்பாக்கெட்", "சீனிபாக்கெட்", "சக்கரைப்பாக்கெட்"], stems: ["சீனிய", "சக்கரைய", "சர்க்கரைய", "சீனி", "சக்கரை", "சர்க்கரை"] },
  eggs: { label: "முட்டை", ordered: 10, unit: "முட்டை", aliases: ["முட்டை", "முட்டைகள்", "முட்ட", "முட்டைங்க", "கோழிமுட்டை", "கோழிமுட்டைகள்", "muttai", "mutta", "egg", "eggs", "எக்"], stems: ["முட்டைய", "முட்டை", "முட்டைகள", "முட்டைங்கள"] },
  soap: { label: "சோப்பு", ordered: 5, unit: "கட்டி", aliases: ["சோப்பு", "சோப்", "சோப்புக்கட்டி", "சோப்கட்டி", "சோப்புக்கட்டிகள்", "சோப்புகள்", "சோப்ஸ்", "soppu", "sopu", "soap", "soaps"], stems: ["சோப்பு", "சோப்ப", "சோப்", "சோப்புக்கட்டிய"] },
};
const productEndings = ["ல", "லே", "லயும்", "லையும்", "லிருந்து", "யிலிருந்து", "ில", "ில்", "ிலே", "ிலயும்", "ிலிருந்து", "ுல", "ுலே", "ுலயும்", "ோட", "யோட", "ுக்கு", "க்கு", "ங்க", "ங்கள்ல", "கள்ல"];
const productForms = new Map();
for (const { aliases, stems } of Object.values(products)) {
  for (const stem of [...aliases.filter(alias => /^\p{Script=Tamil}/u.test(alias)), ...stems]) {
    for (const ending of productEndings) productForms.set(stem + ending, aliases[0]);
  }
}
for (const item of Object.values(products)) {
  for (const alias of item.aliases) productForms.set(alias, alias);
}
const damageWords = ["damage", "damaged", "சேதம்", "டேமேஜ்", "டேமேஜு", "டேமேஜாயிருக்கு", "டேமேஜாகிடுச்சு", "ஒடஞ்சிருக்கு", "ஒடைஞ்சிருக்கு", "உடைஞ்சிருக்கு", "உடைந்தது", "ஒடஞ்சு", "ஒடைஞ்சு", "உடைஞ்சு", "ஒடஞ்சிடுச்சு", "உடைஞ்சுடுச்சு", "கிழிஞ்சிருக்கு", "கிழிஞ்சு", "கிழிஞ்சுடுச்சு", "கிழிஞ்சிடுச்சு", "லீக்", "லீக்காயிருக்கு", "கசிஞ்சிருக்கு", "நசுங்கிருக்கு", "நசுங்கிடுச்சு", "பிஞ்சிருக்கு"];
damageWords.push("டேமேஜாயிடுச்சு", "ஒடைஞ்சிடுச்சு", "உடைஞ்சிருச்சு", "கிழிஞ்சிருச்சு", "கிழிஞ்சுபோச்சு", "கசிஞ்சு", "கசிஞ்சிடுச்சு", "லீக்காகுது", "லீக்கானது", "நசுங்கிப்போச்சு", "நசுங்கி", "பிஞ்சு", "சேதமாயிருக்கு");
const nonArrivalWords = new Set(["வரல", "வரலை", "வரவேயில்ல", "வரவேயில்லை", "வந்ததேயில்ல", "வந்ததேயில்லை", "கிடைக்கல", "கிடைக்கலை"]);
const countSeparators = new Set(["packet", "packets", "box", "boxes", "பாக்கெட்", "பாக்கெட்டு", "பாக்ஸ்", "மூட்டை", "பாட்டில்", "கட்டி", "முட்டை", "வந்தது", "வந்துச்சு", "வந்திருக்கு", "வந்திருக்குது", "வந்து"]);
const countReplyWords = new Set([
  "அது", "அதுல", "தான்", "தாங்க", "மட்டும்", "மட்டுந்தான்", "மொத்தம்", "வந்திருக்கு", "வந்திருக்குங்க",
  "வந்துருக்கு", "வந்துடுச்சு", "வந்துச்சு", "வந்துச்சுங்க", "வந்து", "இருக்கு", "இருக்குங்க",
  "பாக்கெட்", "பாக்கெட்டு", "பாக்ஸ்", "packet", "packets", "box", "boxes", "மூட்டை", "கட்டி",
  "ஆமாங்க", "ஆமா", "அஹ்", "அம்", "வந்திருச்சு", "வந்துருச்சு", "வந்துட்டு", "வந்துட்டுது", "கிடைச்சிருக்கு", "கிடைச்சிருச்சு", "கிடைச்சுது",
]);
const spokenUnits = new Map([
  ["packet", "packet"], ["packets", "packet"], ["பாக்கெட்", "packet"], ["பாக்கெட்டு", "packet"],
  ["box", "box"], ["boxes", "box"], ["பாக்ஸ்", "box"], ["மூட்டை", "மூட்டை"], ["கட்டி", "கட்டி"],
]);
const spokenProductForms = new Map([
  ["பிஸ்கட்ல", "பிஸ்கட்"], ["பிஸ்கட்லே", "பிஸ்கட்"], ["பிஸ்கெட்ல", "பிஸ்கெட்"],
  ["பால்ல", "பால்"], ["பாலில்", "பால்"], ["அரிசில", "அரிசி"],
  ["சக்கரைல", "சக்கரை"], ["சர்க்கரைல", "சர்க்கரை"],
  ["முட்டைல", "முட்டை"], ["சோப்புல", "சோப்பு"],
  ["பாலுல", "பால்"], ["பாக்கெட்ல", "பாக்கெட்"], ["பாக்கெட்டுல", "பாக்கெட்"],
  ["பிஸ்கட்டுல", "பிஸ்கட்"], ["பிஸ்கெட்டுல", "பிஸ்கெட்"], ["அரிசியில", "அரிசி"],
  ["முட்டையில", "முட்டை"], ["சோப்பில", "சோப்பு"],
  ["பாலுக்கு", "பால்"], ["அரிசிக்கு", "அரிசி"], ["அரிசியிலே", "அரிசி"],
  ["சீனில", "சீனி"], ["சோப்புக்கு", "சோப்பு"], ["பிஸ்கட்டுக்கு", "பிஸ்கட்"],
  ["சீனியில", "சீனி"], ["சீனிக்கு", "சீனி"], ["சக்கரையில", "சக்கரை"], ["சக்கரைக்கு", "சக்கரை"],
  ["சர்க்கரையில", "சர்க்கரை"], ["பாலோட", "பால்"], ["பால்லே", "பால்"],
  ["பிஸ்கெட்டுலே", "பிஸ்கெட்"], ["அரிசியோட", "அரிசி"], ["முட்டைங்க", "முட்டை"],
  ["முட்டைகள்ல", "முட்டை"], ["சோப்புலே", "சோப்பு"],
]);
const correctionCues = new Set(["correct", "திருத்து", "கரெக்ஷன்", "sorry", "சாரி", "சாரீ", "ஸாரி", "தப்பு"]);
const quantityEmphasis = /(?:மட்டும்தான்|மட்டுந்தான்|தானுங்க|தாங்க|தானே|தான்|ங்க)$/u;

export function createDelivery() {
  return {
    items: Object.fromEntries(Object.keys(products).map(key => [key, { received: null, damaged: 0 }])),
    draft: null,
  };
}

function spokenNumber(token) {
  token = token.replace(quantityEmphasis, "");
  if (/^[0-9௦-௯]+$/u.test(token)) {
    return Number(token.replace(/[௦-௯]/gu, digit => String(digit.codePointAt(0) - 0x0BE6)));
  }
  const known = numbers.get(token);
  if (known !== undefined) return known;
  for (const [prefix, tens] of compoundTens) {
    if (!token.startsWith(prefix) || token.length === prefix.length) continue;
    const ones = numbers.get(token.slice(prefix.length));
    if (ones > 0 && ones < 10) return tens + ones;
  }
  return undefined;
}

function tokenize(text) {
  const words = text.toLowerCase().normalize("NFC").match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  const tokens = [];
  for (let index = 0; index < words.length; index++) {
    const word = words[index];
    const tens = compoundTens.get(word);
    const ones = spokenNumber(words[index + 1] ?? "");
    if (tens !== undefined && ones > 0 && ones < 10) {
      tokens.push(String(tens + ones));
      index++;
    } else {
      tokens.push(spokenProductForms.get(word) ?? productForms.get(word) ?? word);
    }
  }
  return tokens;
}

export function orderedQuantity(delivery, key) {
  return delivery.ordered?.[key] ?? products[key].ordered;
}

export function updateOrderedQuantities(delivery, quantities) {
  for (const [key, quantity] of Object.entries(quantities)) {
    if (!Object.hasOwn(products, key) || !Number.isSafeInteger(quantity) || quantity < 0) {
      throw new RangeError("Enter whole numbers of zero or more.");
    }
  }
  if (Object.entries(quantities).every(([key, quantity]) => orderedQuantity(delivery, key) === quantity)) {
    return delivery;
  }
  return { ...delivery, ordered: { ...delivery.ordered, ...quantities }, draft: null };
}

function discrepancies(delivery) {
  return Object.entries(delivery.items).flatMap(([key, item]) => {
    const { label, unit } = products[key];
    const ordered = orderedQuantity(delivery, key);
    if (item.received === null) return [];
    const missing = Math.max(0, ordered - item.received);
    const extra = Math.max(0, item.received - ordered);
    const messages = [];
    if (missing) messages.push(`${label} ${missing} ${unit} குறைவா வந்திருக்கு.`);
    if (extra) messages.push(`${label} ${extra} ${unit} கூடுதலா வந்திருக்கு.`);
    if (item.damaged) messages.push(`வந்த ${item.received} ${label} ${unit}-ல ${item.damaged} damage.`);
    return messages;
  });
}

export function deliveryReview(delivery) {
  return [...discrepancies(delivery), "சரியா?"].join(" ");
}

export function applyTranscript(delivery, transcript, pendingDamage, lastProduct) {
  const clarify = (reply, awaitingDamage = pendingDamage) => ({ delivery, reply, awaitingDamage });
  const words = tokenize(transcript);
  const shortAnswer = words.filter(word => !countReplyWords.has(word) && !damageWords.includes(word));
  if (pendingDamage && shortAnswer.length === 1 && spokenNumber(shortAnswer[0]) !== undefined) {
    return applyTranscript(delivery, `${products[pendingDamage].aliases[0]} ${shortAnswer[0]} damage`, pendingDamage);
  }
  const promptedItem = Object.keys(delivery.items).find(key => delivery.items[key].received === null);
  if (!pendingDamage && promptedItem && lastProduct &&
      !words.some(word => damageWords.includes(word)) &&
      shortAnswer.length === 1 && spokenNumber(shortAnswer[0]) !== undefined) {
    const units = new Set(words.map(word => spokenUnits.get(word)).filter(Boolean));
    const candidates = units.size === 0 ? [promptedItem] : [promptedItem, lastProduct].filter(key =>
      units.size === 1 && units.has(spokenUnits.get(products[key].unit) ?? products[key].unit));
    if (candidates.length !== 1) {
      return clarify("எந்தப் பொருளைப் பத்தி சொல்றீங்க? பேரையும் எண்ணிக்கையையும் சொல்லுங்க.");
    }
    return applyTranscript(delivery, `${products[candidates[0]].aliases[0]} ${spokenNumber(shortAnswer[0])}`, undefined, lastProduct);
  }
  const confirmation = ["confirm", "சரி confirm", "சரி", "கன்ஃபார்ம்", "சரி கன்ஃபார்ம்", "ஆமா சரி", "சரிதான்", "கரெக்ட்"].includes(words.join(" "));
  if (confirmation) {
    if (pendingDamage) {
      return clarify(damageQuestion(pendingDamage));
    }
    if (Object.values(delivery.items).some(item => item.received === null)) {
      return clarify("இன்னும் count சொல்லாத item எவ்வளவு வந்ததுன்னு சொல்லுங்க.");
    }
    const messages = discrepancies(delivery);
    const needsReplacement = Object.entries(delivery.items).some(([key, item]) =>
      item.received < orderedQuantity(delivery, key) || item.damaged > 0);
    const draft = messages.length
      ? [...messages, needsReplacement ? "குறைவுக்கும் டேமேஜுக்கும் replacement அல்லது credit ஏற்பாடு பண்ணுங்க." : ""].filter(Boolean).join("\n")
      : "இன்றைய delivery முழுமையாகவும் சேதமின்றியும் வந்தது.";
    return { delivery: { ...delivery, draft }, reply: "Supplier message தயார்." };
  }

  const items = structuredClone(delivery.items);
  const nextItem = Object.keys(items).find(key => items[key].received === null);
  const clauses = transcript.split(/[.!?;\n]+/u).flatMap(segment => {
    const parts = [[]];
    let activeProduct;
    const segmentWords = tokenize(segment);
    for (const [index, original] of segmentWords.entries()) {
      // Chrome can write the rice unit "மூட்டை" as the egg product "முட்டை".
      // In a rice phrase, a count immediately before it marks it as a unit.
      const token = activeProduct === "rice" && original === "முட்டை" &&
        spokenNumber(segmentWords[index - 1] ?? "") !== undefined ? "மூட்டை" : original;
      const product = Object.keys(products).find(key => products[key].aliases.includes(token));
      if (product && activeProduct && product !== activeProduct) parts.push([]);
      if (product) activeProduct = product;
      parts.at(-1).push(token);
    }
    return parts.filter(part => part.length);
  });
  if (!clauses.length) return clarify("Count தெளிவா கேட்கல. மறுபடியும் சொல்லுங்க.");
  let previousProduct;
  for (const clause of clauses) {
    const matches = Object.keys(products).filter(key =>
      products[key].aliases.some(alias => clause.includes(alias)));
    const damageIndex = clause.findIndex(word => damageWords.includes(word));
    const correction = clause.some(word => ["இல்ல", "இல்லை", "இல்லங்க", "illa", "not"].includes(word));
    const refersBack = clause.some(word => ["அதுல", "அதில்", "அதில", "adhula"].includes(word));
    const product = matches[0] ?? (damageIndex >= 0
      ? (previousProduct ?? (refersBack || clause.length <= 4 ? lastProduct : undefined))
      : undefined);
    if (!product || matches.length > 1) {
      return clarify("எந்தப் பொருளைப் பத்தி சொல்றீங்க? பேரையும் எண்ணிக்கையையும் சொல்லுங்க.");
    }

    const counts = clause.map(spokenNumber).filter(value => value !== undefined);
    const countPositions = clause.flatMap((word, index) =>
      spokenNumber(word) === undefined ? [] : [index]);
    const hasTotalAndDamage = counts.length === 2 && countPositions[1] < damageIndex &&
      clause.slice(countPositions[0] + 1, countPositions[1]).some(word =>
        countSeparators.has(word) || /^(?:வந்த|கிடைச்ச)/u.test(word));
    if (counts.some(value => !Number.isSafeInteger(value))) {
      return clarify("எண்ணிக்கையை மறுபடியும் சொல்லுங்க.");
    }
    const item = items[product];
    const nonArrival = clause.some(word => nonArrivalWords.has(word)) ||
      clause.some((word, index) => word === "வரவே" && ["இல்ல", "இல்லை"].includes(clause[index + 1]));
    if (nonArrival) {
      if (counts.length || damageIndex >= 0 || (item.received !== null && item.received !== 0)) {
        return clarify(`${products[product].label} எவ்வளவு வந்தது, எவ்வளவு damage nu தெளிவா சொல்லுங்க.`);
      }
      item.received = 0;
    } else if (correction && damageIndex >= 0 && counts.length === 2 && counts[0] === item.damaged) {
      item.damaged = counts[1];
    } else if (correction && damageIndex < 0 && counts.length === 2 && counts[0] === item.received) {
      item.received = counts[1];
    } else if (!correction && damageIndex >= 0 && counts.length === 2 &&
        (refersBack || hasTotalAndDamage)) {
      [item.received, item.damaged] = counts;
    } else if (!correction && damageIndex >= 0 && counts.length === 1) {
      item.damaged = counts[0];
    } else if (!correction && damageIndex < 0 && counts.length === 1) {
      const explicitCorrection = matches.length === 1 && clause.some(word =>
        correctionCues.has(word) || word === "தான்" || word === "மட்டும்" ||
        (quantityEmphasis.test(word) && spokenNumber(word) !== undefined));
      if (nextItem && nextItem !== product && product !== (previousProduct ?? lastProduct) && item.received !== null &&
          item.received !== counts[0] && !explicitCorrection) {
        return clarify(`${products[nextItem].label} count சொல்லுங்க.`);
      }
      item.received = counts[0];
    } else {
      if (damageIndex >= 0 && item.received !== null) {
        return clarify(damageQuestion(product), product);
      }
      return clarify(`${products[product].label} எவ்வளவு வந்தது, எவ்வளவு damage nu தெளிவா சொல்லுங்க.`);
    }
    if ((item.received === null && damageIndex >= 0) ||
        (item.received !== null && item.damaged > item.received)) {
      return clarify(`${products[product].label} மொத்த count-ம் damage count-ம் மறுபடியும் சொல்லுங்க.`);
    }
    previousProduct = product;
  }

  const pending = Object.entries(items).find(([, item]) => item.received === null);
  const awaitingDamage = pendingDamage && !clauses.some(clause =>
    products[pendingDamage].aliases.some(alias => clause.includes(alias)) &&
    clause.some(word => damageWords.includes(word))) ? pendingDamage : undefined;
  const reply = awaitingDamage
    ? damageQuestion(awaitingDamage)
    : pending
      ? `${products[pending[0]].label} count சொல்லுங்க.`
      : deliveryReview({ ...delivery, items });
  return { delivery: { ...delivery, items, draft: null }, reply, awaitingDamage, lastProduct: previousProduct };
}

function damageQuestion(product) {
  const item = products[product];
  const name = product === "milk" ? "பால் பாக்கெட்" : product === "biscuit" ? "பிஸ்கட் பாக்ஸ்" : item.label;
  return `${name} எத்தனை டேமேஜ்? எண்ணிக்கை மட்டும் சொல்லுங்க.`;
}
