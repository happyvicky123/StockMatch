import assert from "node:assert/strict";
import { test } from "node:test";
import { applyTranscript, createDelivery } from "./public/parser.mjs";
import { deliveryReview, orderedQuantity, updateOrderedQuantities } from "./public/parser.mjs";

const report = "பால் எட்டு packet வந்திருக்கு. Biscuit அஞ்சு box. அதுல ஒரு box damage.";

test("edited order quantities survive voice turns and refresh the confirmed draft", () => {
  const initial = updateOrderedQuantities(createDelivery(), { milk: 7, sugar: 8, soap: 0 });
  const counted = applyTranscript(initial, "பால் எட்டு. பிஸ்கட் அஞ்சு. அரிசி அஞ்சு. சீனி ஆறு. முட்டை பத்து. சோப்பு ஒன்னு").delivery;
  const confirmed = applyTranscript(counted, "சரி").delivery;
  assert.equal(orderedQuantity(confirmed, "milk"), 7);
  assert.match(confirmed.draft, /பால் 1 packet கூடுதலா/);
  assert.match(confirmed.draft, /சர்க்கரை 2 பாக்கெட் குறைவா/);
  assert.match(confirmed.draft, /சோப்பு 1 கட்டி கூடுதலா/);
  assert.equal(updateOrderedQuantities(confirmed, { milk: 7 }), confirmed);
  const edited = updateOrderedQuantities(confirmed, { milk: 12 });
  assert.equal(edited.draft, null);
  assert.equal(edited.items, confirmed.items);
  assert.match(deliveryReview(edited), /பால் 4 packet குறைவா/);
  assert.match(applyTranscript(edited, "சரி").delivery.draft, /பால் 4 packet குறைவா/);
  for (const invalid of [-1, 2.5, NaN]) assert.throws(() => updateOrderedQuantities(confirmed, { milk: invalid }), RangeError);
});

test("the supplied transcript produces the confirmed supplier draft", () => {
  const first = applyTranscript(createDelivery(), report);
  const { milk, biscuit } = first.delivery.items;
  assert.deepEqual({ milk, biscuit }, {
    milk: { received: 8, damaged: 0 },
    biscuit: { received: 5, damaged: 1 },
  });
  assert.equal(first.reply, "அரிசி count சொல்லுங்க.");

  const corrected = applyTranscript(first.delivery, "பால் எட்டு இல்ல, ஒன்பது.");
  assert.deepEqual(corrected.delivery.items.milk, { received: 9, damaged: 0 });
  assert.deepEqual(corrected.delivery.items.biscuit, first.delivery.items.biscuit);
  assert.equal(corrected.delivery.draft, null);

  const finalReview = applyTranscript(corrected.delivery, "அரிசி நாலு மூட்டை. சக்கரை அஞ்சு பாக்கெட். முட்டை பத்து வந்திருக்கு, அதுல ஒன்னு ஒடஞ்சிருக்கு. சோப்பு அஞ்சு கட்டி.");
  const completed = finalReview.delivery;
  assert.match(finalReview.reply, /பால் 1 packet.*5 Biscuit box-ல 1 damage.*அரிசி 1 மூட்டை.*சரியா\?/);
  assert.deepEqual(completed.items.eggs, { received: 10, damaged: 1 });
  const confirmed = applyTranscript(completed, "சரி, confirm.").delivery;
  assert.match(confirmed.draft, /பால் 1 packet/);
  assert.match(confirmed.draft, /5 Biscuit box-ல 1 damage/);
  assert.match(confirmed.draft, /அரிசி 1 மூட்டை/);
});

test("earlier damage is silent during counting and appears in the final review", () => {
  let result = applyTranscript(createDelivery(), "பால் எட்டு பாக்கெட் வந்திருக்கு, அதுல ரெண்டு டேமேஜ்");
  assert.equal(result.reply, "Biscuit count சொல்லுங்க.");
  result = applyTranscript(result.delivery, "பிஸ்கட் அஞ்சு");
  assert.equal(result.reply, "அரிசி count சொல்லுங்க.");
  result = applyTranscript(result.delivery, "அரிசி அஞ்சு");
  assert.equal(result.reply, "சர்க்கரை count சொல்லுங்க.");
  result = applyTranscript(result.delivery, "சக்கரை அஞ்சு. முட்டை பத்து. சோப்பு அஞ்சு.");
  assert.match(result.reply, /பால் 2 packet.*வந்த 8 பால் packet-ல 2 damage.*சரியா\?/);
  assert.equal(result.delivery.draft, null);
});

test("browser transcripts can omit punctuation and mix number formats", () => {
  const result = applyTranscript(createDelivery(), "Paal ௮ packet வந்திருக்கு பிஸ்கெட் five box அதுல ஒரு box டேமேஜ்");
  assert.deepEqual(result.delivery.items, applyTranscript(createDelivery(), report).delivery.items);
});

test("invalid changes and premature confirmation preserve delivery state", () => {
  const delivery = applyTranscript(createDelivery(), report).delivery;
  for (const phrase of ["எட்டு இல்ல, ஒன்பது.", "Biscuit 6 box damage."]) {
    assert.equal(applyTranscript(delivery, phrase).delivery, delivery);
  }
  assert.equal(applyTranscript(createDelivery(), "சரி, confirm.").delivery.draft, null);
});

test("Chrome Tamil transcript recognizes colloquial one as damage count", () => {
  const delivery = applyTranscript(createDelivery(), "பால் எட்டு பாக்கெட் வந்து இருக்கு").delivery;
  const result = applyTranscript(delivery, "பிஸ்கட் அஞ்சு பாக்கெட் வந்து இருக்கு அதுல ஒன்னு டேமேஜ்");
  assert.deepEqual(result.delivery.items.biscuit, { received: 5, damaged: 1 });
  assert.deepEqual(result.delivery.items.milk, { received: 8, damaged: 0 });
});

test("an unclear damage report asks a product-specific question without changing stock", () => {
  const delivery = applyTranscript(createDelivery(), "பால் எட்டு பாக்கெட் வந்திருக்கு").delivery;
  const unclear = applyTranscript(delivery, "பால் டேமேஜ்");
  assert.equal(unclear.delivery, delivery);
  assert.match(unclear.reply, /பால் பாக்கெட் எத்தனை டேமேஜ்/);
  const answer = applyTranscript(delivery, "பால் ரெண்டு பாக்கெட் டேமேஜ்");
  assert.deepEqual(answer.delivery.items.milk, { received: 8, damaged: 2 });
});

test("a short spoken answer uses the item from the clarification", () => {
  const delivery = applyTranscript(createDelivery(), "பால் எட்டு பாக்கெட் வந்திருக்கு").delivery;
  const question = applyTranscript(delivery, "பால் டேமேஜ்");
  const answer = applyTranscript(delivery, "ரெண்டு தான்", question.awaitingDamage);
  assert.deepEqual(answer.delivery.items.milk, { received: 8, damaged: 2 });
  assert.equal(answer.awaitingDamage, undefined);
  assert.equal(applyTranscript(delivery, "ரெண்டு தான்").delivery, delivery);
  assert.equal(applyTranscript(delivery, "சரி", question.awaitingDamage).delivery, delivery);
});

test("rice sack homophones do not overwrite eggs", () => {
  const order = applyTranscript(createDelivery(), "முட்டை பத்து").delivery;
  const rice = applyTranscript(order, "அரிசி நாலு முட்டை ஒரு முட்டை டேமேஜ்");
  assert.deepEqual(rice.delivery.items.rice, { received: 4, damaged: 1 });
  assert.deepEqual(rice.delivery.items.eggs, order.items.eggs);
  const separate = applyTranscript(order, "அரிசி நாலு மூட்டை வந்துச்சு. ஒரு மூட்டை damage");
  assert.deepEqual(separate.delivery.items.rice, rice.delivery.items.rice);
  const both = applyTranscript(createDelivery(), "அரிசி நாலு மூட்டை முட்டை பத்து");
  assert.equal(both.delivery.items.rice.received, 4);
  assert.equal(both.delivery.items.eggs.received, 10);
});

test("spoken eleven and compact damage reports keep damage within received stock", () => {
  for (const count of ["பதினோரு", "பதினொன்று", "eleven", "11"]) {
    const result = applyTranscript(createDelivery(), `பால் ${count} பாக்கெட் ஒரு டேமேஜ்`);
    assert.deepEqual(result.delivery.items.milk, { received: 11, damaged: 1 });
    assert.equal(result.reply, "Biscuit count சொல்லுங்க.");
  }
  const delivery = createDelivery();
  assert.equal(applyTranscript(delivery, "பால் ஒன்னு ரெண்டு டேமேஜ்").delivery, delivery);
  assert.equal(applyTranscript(delivery, "பால் ஒரு பாக்கெட் ரெண்டு டேமேஜ்").delivery, delivery);
});

test("colloquial product suffix resolves the item without replacing its received count", () => {
  const delivery = applyTranscript(createDelivery(), "பால் அஞ்சு பாக்கெட் ரெண்டு டேமேஜ். பிஸ்கட் ஆறு").delivery;
  const result = applyTranscript(delivery, "பிஸ்கட்ல ஒன்னு டேமேஜ்");
  assert.deepEqual(result.delivery.items.biscuit, { received: 6, damaged: 1 });
  assert.deepEqual(result.delivery.items.milk, delivery.items.milk);
  assert.equal(result.reply, "அரிசி count சொல்லுங்க.");
});

test("spoken aliases and extra stock reach the final review and the supplier draft", () => {
  const review = applyTranscript(createDelivery(),
    "பாலு பதினொன்னு. பிஸ்கட்டு அஞ்சு. arisi anju. சீனி அஞ்சு. முட்ட பத்து. சோப் அஞ்சு.");
  assert.equal(review.delivery.items.milk.received, 11);
  assert.equal(review.delivery.items.rice.received, 5);
  assert.match(review.reply, /பால் 1 packet கூடுதலா வந்திருக்கு/);
  const confirmed = applyTranscript(review.delivery, "சரி").delivery;
  assert.match(confirmed.draft, /பால் 1 packet கூடுதலா வந்திருக்கு/);
  assert.doesNotMatch(confirmed.draft, /replacement|குறைவா/i);
});

test("rice prompt protects a recorded biscuit count and accepts a short damage follow-up", () => {
  const initial = applyTranscript(createDelivery(), "பால் பதினஞ்சு. பிஸ்கட் ஆறு").delivery;
  const misheard = applyTranscript(initial, "பிஸ்கட் இரண்டு வந்திருக்கு");
  assert.equal(misheard.delivery, initial);
  assert.equal(misheard.reply, "அரிசி count சொல்லுங்க.");
  const rice = applyTranscript(initial, "அரிசி ரெண்டுதான் வந்திருக்கு");
  const followUp = applyTranscript(rice.delivery, "ஒன்னு டேமேஜ்", undefined, rice.lastProduct);
  assert.deepEqual(followUp.delivery.items.rice, { received: 2, damaged: 1 });
  assert.deepEqual(followUp.delivery.items.biscuit, { received: 6, damaged: 0 });
  const single = applyTranscript(initial, "அரிசி ரெண்டுதான் வந்திருக்கு. ஒன்னு damage");
  assert.deepEqual(single.delivery.items.rice, followUp.delivery.items.rice);
});

test("an emphatic named correction updates an earlier item while rice is pending", () => {
  const milk = applyTranscript(createDelivery(), "பால் எட்டு");
  const biscuit = applyTranscript(milk.delivery, "பிஸ்கட் நாலு", undefined, milk.lastProduct);
  for (const phrase of ["பால் நாலுதான் வந்திருக்கு.", "பால் நாலு தான் வந்திருக்கு."]) {
    const corrected = applyTranscript(biscuit.delivery, phrase, undefined, biscuit.lastProduct);
    assert.equal(corrected.delivery.items.milk.received, 4);
    assert.equal(corrected.delivery.items.biscuit.received, 4);
    assert.equal(corrected.delivery.items.rice.received, null);
    assert.equal(corrected.reply, "அரிசி count சொல்லுங்க.");
  }
});

test("a colloquial correction updates rice while sugar is pending", () => {
  const initial = applyTranscript(createDelivery(), "பால் பதினொன்னு. பிஸ்கட் மூணு பாக்ஸ் ஒன்னு டேமேஜ். அரிசி ஒன்னு").delivery;
  const result = applyTranscript(initial, "சாரி சாரி அரிசி வந்து அஞ்சு");
  assert.deepEqual(result.delivery.items.rice, { received: 5, damaged: 0 });
  assert.deepEqual(result.delivery.items.biscuit, initial.items.biscuit);
  assert.equal(result.reply, "சர்க்கரை count சொல்லுங்க.");
});

test("colloquial short answers use the active count or damage question", () => {
  const prior = applyTranscript(createDelivery(), "பால் பதினொன்னு. பிஸ்கட் அஞ்சு");
  const initial = prior.delivery;
  const rice = applyTranscript(initial, "ரெண்டுதாங்க வந்துச்சு", undefined, prior.lastProduct);
  assert.deepEqual(rice.delivery.items.rice, { received: 2, damaged: 0 });
  const question = applyTranscript(rice.delivery, "அரிசியிலே டேமேஜு");
  const answer = applyTranscript(rice.delivery, "ஒன்னு மட்டுந்தான்", question.awaitingDamage);
  assert.deepEqual(answer.delivery.items.rice, { received: 2, damaged: 1 });
  const eggs = applyTranscript(initial, "முட்டை பத்துதாங்க வந்துச்சு ஒன்னு ஒடஞ்சு போச்சு");
  assert.deepEqual(eggs.delivery.items.eggs, { received: 10, damaged: 1 });
  assert.equal(applyTranscript(initial, "ரெண்டு இல்ல மூணு").delivery, initial);
});

test("expanded colloquial names, compound numbers, and damage phrases work together", () => {
  const result = applyTranscript(createDelivery(),
    "பால்பாக்கெட் இருவத்தி நாலு வந்துருச்சு ஒன்னு கசிஞ்சிருக்கு. சீனியில அஞ்சு பாக்கெட் கிடைச்சுது ஒன்னு கிழிஞ்சிடுச்சு. முட்டைங்க முப்பத்தி ரெண்டு. சோப்புக்கட்டி நாப்பத்தி அஞ்சு");
  assert.deepEqual(result.delivery.items.milk, { received: 24, damaged: 1 });
  assert.deepEqual(result.delivery.items.sugar, { received: 5, damaged: 1 });
  assert.equal(result.delivery.items.eggs.received, 32);
  assert.equal(result.delivery.items.soap.received, 45);
});

test("product endings and joined tens resolve only known grocery items", () => {
  const result = applyTranscript(createDelivery(),
    "மில்க்பாக்கெட் இருவத்திநாலு. பிஸ்கட்டுலயும் அஞ்சு. அரிசிமூட்டை நாப்பத்திஅஞ்சு. சீனியிலிருந்து ரெண்டு. கோழிமுட்டை முப்பத்தி ரெண்டு. சோப்புக்கட்டியில அஞ்சு");
  for (const [key, expected] of Object.entries({ milk: 24, biscuit: 5, rice: 45, sugar: 2, eggs: 32, soap: 5 })) {
    assert.equal(result.delivery.items[key].received, expected);
  }
  const empty = createDelivery();
  assert.equal(applyTranscript(empty, "பருப்புல ரெண்டு").delivery, empty);
  assert.equal(applyTranscript(empty, "அரிசி அஞ்சு வரல").delivery, empty);
  assert.equal(applyTranscript(empty, "அரிசி வரவே இல்ல").delivery.items.rice.received, 0);
});

test("repeating the last item with a new total corrects all six products while another item is pending", () => {
  const phrases = [
    ["milk", "பால் பாக்கெட்"], ["biscuit", "பிஸ்கட் பாக்ஸ்"], ["rice", "அரிசி மூட்டை"],
    ["sugar", "சீனி பாக்கெட்"], ["eggs", "முட்டை"], ["soap", "சோப்புக்கட்டி"],
  ];
  for (const [key, phrase] of phrases) {
    const first = applyTranscript(createDelivery(), `${phrase} ரெண்டு`);
    assert.equal(first.delivery.items[key].received, 2);
    const corrected = applyTranscript(first.delivery, `${phrase} மூணு`, undefined, first.lastProduct);
    assert.equal(corrected.delivery.items[key].received, 3);
    assert.equal(corrected.delivery.items[key].damaged, 0);
    for (const [other, item] of Object.entries(first.delivery.items)) {
      if (other !== key) assert.deepEqual(corrected.delivery.items[other], item);
    }
  }
});

test("an omitted product name uses the unit and never records packets as biscuit boxes", () => {
  const milk = applyTranscript(createDelivery(), "பால் பாக்கெட் மூணு");
  const corrected = applyTranscript(milk.delivery, "பாக்கெட் ரெண்டு தான்", undefined, milk.lastProduct);
  assert.equal(corrected.delivery.items.milk.received, 2);
  assert.equal(corrected.delivery.items.biscuit.received, null);
  assert.equal(corrected.reply, "Biscuit count சொல்லுங்க.");
  const biscuit = applyTranscript(corrected.delivery, "பாக்ஸ் நாலு", undefined, corrected.lastProduct);
  assert.equal(biscuit.delivery.items.biscuit.received, 4);
  const rice = applyTranscript(biscuit.delivery, "மூட்டை அஞ்சு", undefined, biscuit.lastProduct);
  assert.equal(rice.delivery.items.rice.received, 5);
  assert.equal(applyTranscript(rice.delivery, "பாக்ஸ் நாலு", undefined, rice.lastProduct).delivery, rice.delivery);
  const partial = applyTranscript(createDelivery(), "பால் பாக்கெட் மூணு. பிஸ்கட் அஞ்சு. அரிசி அஞ்சு");
  assert.equal(applyTranscript(partial.delivery, "பாக்கெட் ரெண்டு", undefined, "milk").delivery, partial.delivery);
});

test("supplier draft includes every positive extra on its own line with zero extras omitted", () => {
  const report = applyTranscript(createDelivery(),
    "பால் பதினொன்னு. பிஸ்கட் ஆறு பாக்ஸ் ஒன்னு டேமேஜ். அரிசி ஏழு. சீனி ஆறு பாக்கெட் ஒன்னு டேமேஜ். முட்டை பத்து. சோப்பு நாலு").delivery;
  const lines = applyTranscript(report, "சரி").delivery.draft.split("\n");
  assert.deepEqual(lines.filter(line => line.includes("கூடுதலா")), [
    "பால் 1 packet கூடுதலா வந்திருக்கு.",
    "Biscuit 1 box கூடுதலா வந்திருக்கு.",
    "அரிசி 2 மூட்டை கூடுதலா வந்திருக்கு.",
    "சர்க்கரை 1 பாக்கெட் கூடுதலா வந்திருக்கு.",
  ]);
  assert.ok(lines.some(line => line.includes("6 சர்க்கரை பாக்கெட்-ல 1 damage")));
});
