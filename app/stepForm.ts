// Turns each contact form into a step-by-step form:
// services -> preferences -> details -> preview -> thank you.
const EMAIL = "hello@dapper.com";
const WHATSAPP = "919872635410";

const services: [string, string][] = [
  ["Haircut & styling", "From ₹250"], ["Beard styling", "From ₹200"],
  ["Hot towel shave", "From ₹350"], ["Facial & skincare", "From ₹400"],
  ["Hair colour", "From ₹350"], ["Hair treatment", "From ₹250"],
];
const times = ["Morning", "Afternoon", "Evening"];
const visits = ["First visit", "Visited before"];
const titles = ["What would you like?", "When suits you?", "Your details", "Check your request"];

type Child = Node | string;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", ...children: Child[]) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
}

export default function stepForm(form: HTMLFormElement, signal: AbortSignal) {
  const original = Array.from(form.childNodes);
  const picked = new Set<string>();
  const answers = { time: "", visit: "" };
  const values = { Name: "", Phone: "", Email: "", Message: "" };
  let step = 0;

  const root = el("div", "sf");
  form.noValidate = true;
  form.replaceChildren(root);

  function card(label: string, note: string, selected: boolean, onClick: () => void) {
    const button = el("button", "sf-card", el("strong", "", label));
    if (note) button.append(el("small", "", note));
    button.type = "button";
    button.setAttribute("aria-pressed", String(selected));
    button.addEventListener("click", () => {
      onClick();
      root.querySelector(".sf-error")!.textContent = "";
    });
    return button;
  }

  function choice(key: "time" | "visit", options: string[]) {
    const group = el("div", "sf-cards sf-small");
    for (const option of options) {
      group.append(card(option, "", answers[key] === option, () => {
        answers[key] = option;
        for (const b of Array.from(group.children)) b.setAttribute("aria-pressed", String(b.textContent === option));
      }));
    }
    return group;
  }

  function field(name: keyof typeof values, type: string, placeholder: string) {
    const input = type === "textarea" ? el("textarea") : el("input");
    if (input instanceof HTMLInputElement) input.type = type;
    input.name = name;
    input.placeholder = placeholder;
    input.value = values[name];
    input.addEventListener("input", () => { values[name] = input.value; });
    return el("label", "sf-field", el("span", "", name === "Message" ? "Message (optional)" : name), input);
  }

  function problem() {
    if (step === 0 && !picked.size) return "Please choose at least one service.";
    if (step === 1 && (!answers.time || !answers.visit)) return "Please answer both questions.";
    if (step === 2) {
      if (!values.Name.trim()) return "Please enter your name.";
      if (!/^(\+?91|0)?[6-9]\d{9}$/.test(values.Phone.replace(/[\s-]/g, ""))) return "Please enter a valid 10-digit mobile number.";
      if (!/^\S+@\S+\.\S+$/.test(values.Email.trim())) return "Please enter a valid email address.";
    }
    return "";
  }

  function summary(): [string, string][] {
    return [
      ["Services", Array.from(picked).join(", ")], ["Preferred time", answers.time], ["Visit", answers.visit],
      ["Name", values.Name.trim()], ["Phone", values.Phone.trim()], ["Email", values.Email.trim()],
      ["Message", values.Message.trim() || "None"],
    ];
  }

  function button(label: string, type: "button" | "submit", className: string, onClick?: () => void) {
    const node = el("button", className, label);
    node.type = type;
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }

  function go(next: number) {
    step = next;
    render();
    root.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
    root.scrollIntoView({ block: "nearest" });
  }

  function thankYou() {
    const text = summary().map(([k, v]) => k + ": " + v).join("\n");
    const mail = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Dapper enquiry") + "&body=" + encodeURIComponent(text);
    const whatsapp = el("a", "sf-link", "Send on WhatsApp instead");
    whatsapp.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text);
    whatsapp.target = "_blank";
    whatsapp.rel = "noopener";
    const title = el("h3", "", "Thank you, " + values.Name.trim() + "!");
    title.tabIndex = -1;
    root.replaceChildren(el("div", "sf-thanks",
      el("div", "sf-tick", "✓"), title,
      el("p", "", "Your email app should open with your request filled in. Press send there so it reaches us."),
      whatsapp,
      button("Start a new request", "button", "sf-back", () => {
        picked.clear();
        Object.assign(answers, { time: "", visit: "" });
        Object.assign(values, { Name: "", Phone: "", Email: "", Message: "" });
        go(0);
      }),
    ));
    title.focus({ preventScroll: true });
    location.href = mail;
  }

  function render() {
    const title = el("h3", "", titles[step]);
    title.tabIndex = -1;
    const bar = el("div", "sf-bar");
    titles.forEach((_, i) => bar.append(el("i", i <= step ? "on" : "")));
    const body = el("div", "sf-body");

    if (step === 0) {
      const grid = el("div", "sf-cards");
      for (const [name, price] of services) {
        const item = card(name, price, picked.has(name), () => {
          if (!picked.delete(name)) picked.add(name);
          item.setAttribute("aria-pressed", String(picked.has(name)));
        });
        grid.append(item);
      }
      body.append(el("p", "", "Pick one or more."), grid);
    } else if (step === 1) {
      body.append(el("p", "", "Preferred time"), choice("time", times), el("p", "", "Have you visited us?"), choice("visit", visits));
    } else if (step === 2) {
      body.append(field("Name", "text", "Rahul Kumar"), field("Phone", "tel", "98765 43210"),
        field("Email", "email", "you@example.com"), field("Message", "textarea", "Anything we should know?"));
    } else {
      const list = el("dl", "sf-preview");
      for (const [key, value] of summary()) list.append(el("dt", "", key), el("dd", "", value));
      body.append(list);
    }

    const error = el("p", "sf-error");
    error.setAttribute("role", "alert");
    const actions = el("div", "sf-actions");
    if (step > 0) actions.append(button(step === 3 ? "Edit" : "Back", "button", "sf-back", () => go(step - 1)));
    actions.append(button(step === 3 ? "Submit" : step === 2 ? "Preview" : "Next", "submit", "sf-next"));
    root.replaceChildren(el("div", "sf-step", "Step " + (step + 1) + " of " + titles.length), bar, title, body, error, actions);
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const message = problem();
    if (message) root.querySelector(".sf-error")!.textContent = message;
    else if (step < 3) go(step + 1);
    else thankYou();
  }, { signal });

  render();
  return () => form.replaceChildren(...original);
}
