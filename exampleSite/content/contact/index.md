---
title: "Contact"
load_contact_js: true   # ← this flag turns on the script only here
head-end: true   # ← or whatever boolean key you want to use
keywords: ["..."] #replace
---

{{< header-contact >}}

<!-- Replace Example Text and replace mailto address. Replace contact_picture.webp, found at themes/musician-portfolio/static/images  -->
<div class="hide-on-mobile">
  <img style="float: right; width: 50%; margin-right: -5%; border-radius: 20px;" src="/images/contact_picture.webp" />
</div>
<h5 style="margin-right: 50%; margin-left: -5%">
 Example Text: For inquiries about <strong> performances</strong>, <strong>composition commissions</strong>, or <strong>collaborations</strong>, please send a message below or email <a href="mailto:email">email</a>. </h5>
<script src="https://www.google.com/recaptcha/api.js?render={{ .Site.Params.recaptchaSiteKey }}"></script>
<form 
  id="contact-form"
  class="contact-form"
  netlify-honeypot="bot-field"
  style="margin-left: -5%; margin-top: 3%"
>
  <!-- Netlify / spam protection (optional – keep if you're also using Netlify) -->
  <input type="hidden" name="form-name" value="contact" />
  <p hidden>
    <label>Don’t fill this out if you're human: <input name="bot-field" /></label>
  </p>

  <input type="hidden" name="g-recaptcha-response" id="recaptchaToken">

  <div class="form-group name-group">
    <label for="firstName">Name <span class="required">(required)</span></label>
    <div class="name-fields">
      <input
        type="text"
        id="firstName"
        name="firstName"
        placeholder="First Name"
        required
      />
      <input
        type="text"
        id="lastName"
        name="lastName"
        placeholder="Last Name"
      />
    </div>
  </div>

  <div class="form-group">
    <label for="email">Email <span class="required">(required)</span></label>
    <input
      type="email"
      id="email"
      name="email"
      placeholder="your@email.com"
      required
    />
  </div>

  <div class="form-group">
    <label for="message">Message <span class="required">(required)</span></label>
    <textarea
      id="message"
      name="message"
      rows="6"
      placeholder="Write your message here..."
      required
    ></textarea>
  </div>

  <div class="form-group file-upload">
    <label for="file">Attachment (optional)</label>
    <input
      type="file"
      id="file"
      name="attachment"
      accept=".pdf,.doc,.docx,.txt,.webp,.webp,.zip"
    />
Max 50 MB — scores, recordings, proposals, etc.
  </div>

  <button type="submit" class="btn">Send Message</button>
</form>
<div style="height: 128px"> </div>
<div id="status"></div>