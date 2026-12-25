// The form opens the visitor's own email app with the message filled in, because
// a static site has no server to send it to. The checks are the ones the Django
// form made: spaces alone do not count, and the email needs a full domain.
document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".contact-form");
  if (!form) return;
  const recipient = "kshetiradurga27@gmail.com";
  const status = form.querySelector(".form-status");
  const fields = [...form.querySelectorAll("input, textarea")];

  const clearErrors = () => {
    form.querySelectorAll(".notice, .errorlist").forEach((element) => element.remove());
    fields.forEach((field) => {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    });
  };

  const errorFor = (field) => {
    const value = field.value.trim();
    if (!value) return "This field is required.";
    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(value)) return "Enter a valid email address.";
    return "";
  };

  const showError = (field, text) => {
    const list = document.createElement("ul");
    const item = document.createElement("li");
    list.className = "errorlist";
    list.id = `${field.id}_error`;
    item.textContent = text;
    list.append(item);
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", list.id);
    field.after(list);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      if (status) status.textContent = "Please complete each field with a valid email address.";
      return;
    }

    clearErrors();
    if (status) status.textContent = "";
    const invalid = fields.filter(errorFor);
    if (invalid.length) {
      invalid.forEach((field) => showError(field, errorFor(field)));
      const notice = document.createElement("p");
      notice.className = "notice error";
      notice.setAttribute("role", "status");
      notice.textContent = "Your message was not sent. Please correct the fields below.";
      form.querySelector("h3").after(notice);
      document.getElementById("contact").scrollIntoView();
      return;
    }

    const [name, email, subject, message] = ["name", "email", "subject", "message"].map((key) => form.elements[key].value.trim());
    const body = `${message}\n\n${name}\n${email}`.replace(/\r?\n/g, "\r\n");
    // The fields stay filled in, so nothing is lost if no email app opens.
    if (status) status.textContent = "Your email app should open with this message. Press send there to finish.";
    window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
});
