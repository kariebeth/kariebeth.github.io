const initial = { print: 1, marble: 0 };
const seats = { ...initial };
const result = document.querySelector("#result");
const reset = document.querySelector("#reset");

const sessions = Array.from(document.querySelectorAll("[data-class]"), card => ({
  key: card.dataset.class,
  title: card.querySelector("h3").textContent,
  availability: card.querySelector("[data-availability]"),
  open: card.querySelector("[data-open]"),
  form: card.querySelector("form"),
  input: card.querySelector("input"),
  submit: card.querySelector("[data-submit]"),
  cancel: card.querySelector("[data-cancel]")
}));

function update(session) {
  const open = seats[session.key] > 0;
  session.availability.textContent = open ? "Seats available · 1 seat left" : "Class is full · no seats available";
  session.open.textContent = open ? "Reserve a seat" : "Join the waitlist";
  session.open.setAttribute("aria-label", session.open.textContent + " for " + session.title);
  session.submit.textContent = open ? "Confirm reservation" : "Confirm waitlist";
}

function close(session, focus = true) {
  session.form.reset();
  session.input.setCustomValidity("");
  session.form.hidden = true;
  session.open.setAttribute("aria-expanded", "false");
  if (focus) session.open.focus();
}

for (const session of sessions) {
  update(session);
  session.open.addEventListener("click", () => {
    if (!session.form.hidden) return close(session);
    for (const other of sessions) if (other !== session) close(other, false);
    result.textContent = "";
    session.form.hidden = false;
    session.open.setAttribute("aria-expanded", "true");
    session.input.focus();
  });
  session.cancel.addEventListener("click", () => {
    close(session);
    result.textContent = "Canceled. Availability hasn’t changed.";
  });
  session.input.addEventListener("input", () => session.input.setCustomValidity(""));
  session.form.addEventListener("submit", event => {
    event.preventDefault();
    if (!session.input.value.trim()) {
      session.input.setCustomValidity("Enter a demo name.");
      session.input.reportValidity();
      return;
    }
    const booked = seats[session.key] > 0;
    if (booked) seats[session.key] -= 1;
    update(session);
    close(session);
    result.textContent = booked
      ? "Demo reservation confirmed for " + session.title + ". The class is now full."
      : "Added to the demo waitlist for " + session.title + ". No seat is reserved.";
  });
}

reset.addEventListener("click", () => {
  Object.assign(seats, initial);
  for (const session of sessions) {
    close(session, false);
    update(session);
  }
  result.textContent = "Demo reset. Printmaking Basics has one available seat.";
});
document.querySelector("#workshops").hidden = false;
reset.hidden = false;
