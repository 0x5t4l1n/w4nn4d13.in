import { HINTS, type Subject } from '../data/site';

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/** Sends through Web3Forms, which emails the message on. Throws unless it confirms delivery. */
async function deliver(data: ContactMessage, form: HTMLFormElement): Promise<string> {
  // Form data, not JSON: JSON would add a preflight request, which their bot protection can block.
  const body = new FormData();
  body.set('access_key', form.querySelector<HTMLInputElement>('[name="access_key"]')!.value);
  body.set('subject', `[${data.subject}] Message from ${data.name}`);
  body.set('from_name', 'w4nn4d13.in');
  body.set('name', data.name);
  body.set('email', data.email);
  body.set('topic', data.subject);
  body.set('message', data.message);
  const res = await fetch(form.action, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body,
    signal: AbortSignal.timeout(15000),
  });
  const reply = await res.json();
  if (!res.ok || !reply.success) throw new Error(`Web3Forms replied ${res.status}`);
  return 'Message sent. The reply will go to the email address you entered.';
}

type Field = HTMLInputElement | HTMLTextAreaElement;

function problem(field: Field): string {
  const value = field.value.trim();
  if (field.name === 'name' && !value) return 'Enter your name.';
  if (field.name === 'email') {
    if (!value) return 'Enter your email address.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a full email address, like you@example.com.';
  }
  if (field.name === 'message') {
    if (!value) return 'Write a message.';
    if (value.length < 10) return 'Write at least 10 characters.';
  }
  return '';
}

function check(field: Field): boolean {
  const text = problem(field);
  const error = document.getElementById(`${field.id}-error`)!;
  error.textContent = text;
  error.hidden = !text;
  if (text) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  return !text;
}

document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
  form.noValidate = true;
  const fields = [...form.querySelectorAll<Field>('input[required], textarea[required]')];
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const subject = form.querySelector<HTMLSelectElement>('select')!;
  const hint = form.querySelector<HTMLElement>('.field-hint')!;

  const syncHint = () => {
    const text = HINTS[subject.value as Subject];
    hint.hidden = !text;
    if (text) hint.textContent = text;
  };
  subject.addEventListener('change', syncHint);
  syncHint();

  // Links such as "Get your software tested" choose the subject on their way to the form.
  document.querySelectorAll<HTMLAnchorElement>('a[data-subject]').forEach((link) =>
    link.addEventListener('click', () => {
      subject.value = link.dataset.subject!;
      syncHint();
    }));

  // Errors appear on submit, then clear as each field is corrected.
  fields.forEach((f) => f.addEventListener('input', () => f.hasAttribute('aria-invalid') && check(f)));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.textContent = '';
    status.dataset.state = '';
    const invalid = fields.filter((f) => !check(f));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? '').trim();
    // Only a bot fills the hidden field. It gets no hint that the message was dropped.
    if (text('website')) {
      form.reset();
      syncHint();
      status.textContent = 'Message sent.';
      return;
    }

    button.disabled = true;
    button.textContent = 'Sending';
    try {
      status.textContent = await deliver(
        { name: text('name'), email: text('email'), subject: text('subject'), message: text('message') },
        form,
      );
      status.dataset.state = 'done';
      form.reset();
      syncHint();
    } catch {
      status.dataset.state = 'error';
      status.textContent = `The message was not sent. Your text is still here: try again, or write to ${form.dataset.email}.`;
    } finally {
      button.disabled = false;
      button.textContent = 'Send message';
    }
  });
});
