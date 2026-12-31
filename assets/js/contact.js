const form = document.getElementById('contact-form');

if (form) {
  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    const status = document.getElementById('status');
    status.textContent = 'Sending...';

  // ────────────────────────────────────────────────
  // Generate reCAPTCHA v3 token
  // ────────────────────────────────────────────────
  let recaptchaToken;
  try {
    recaptchaToken = await grecaptcha.execute(recaptchaSiteKey, {
    action: 'submit_contact_form'});
    console.log("reCAPTCHA token:", recaptchaToken);  // after await grecaptcha.execute(...)
    document.getElementById('recaptchaToken').value = recaptchaToken;
  } catch (err) {
    status.textContent = 'reCAPTCHA failed to load. Please try again.';
    console.error('reCAPTCHA error:', err);
    return;
  }

  // ────────────────────────────────────────────────
  // File handling (unchanged)
  // ────────────────────────────────────────────────
  const fileInput = document.getElementById('file');
  let fileData = null;
  let fileName = null;
  let fileType = null;

  if (fileInput.files.length > 0) {
    const file = fileInput.files[0];
    if (file.size > 50 * 1024 * 1024) {
      status.textContent = 'File too large (max 50 MB).';
      return;
    }

    try {
      fileData = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(file);
      });
      fileName = file.name;
      fileType = file.type || 'application/octet-stream';
    } catch (err) {
      status.textContent = 'Error reading file.';
      console.error(err);
      return;
    }
  }

  // Prepare payload
  const data = {
  name: (
    [document.getElementById('firstName').value.trim(),
     document.getElementById('lastName').value.trim()]
      .filter(Boolean)
      .join(" ") || "Unnamed"
  ),
  email:    document.getElementById('email').value.trim(),
  message:  document.getElementById('message').value.trim(),
  file:     fileData,
  fileName: fileName,
  fileType: fileType,
  recaptchaToken: recaptchaToken
};

  try {
    const response = await fetch(contactFormScriptURL, {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(data)
    });
    const result = await response.json();

    if (result.result === 'success') {
      status.textContent = 'Message sent successfully!' + (fileName ? ` (file: ${fileName})` : '');
      document.getElementById('contact-form').reset();
    } else {
      status.textContent = 'Error: ' + (result.message || 'Unknown error');
    }
  } catch (err) {
    status.textContent = 'Network error. Please try again.';
    console.error(err);
  }
});
}