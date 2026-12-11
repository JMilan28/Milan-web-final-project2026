// Sample sign up / sign in for MotorOil PH.
// It only checks that the email LOOKS valid and the password isn't too short.
// Nothing is verified or sent anywhere, and the password is never stored.

(function () {
  const ACCOUNT_KEY = "motoroil-account";   // email used to sign up
  const SESSION_KEY = "motoroil-signed-in"; // email of the signed-in user
  const MIN_PASSWORD = 6;                   // change this to require longer/shorter passwords

  // ---------- Storage ----------
  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  function remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }

  // ---------- Validation ----------
  // Accepts things like name@example.com (needs text, an @, and a domain with a dot)
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }

  // ---------- Build the sign-in screen ----------
  const screen = document.createElement("div");
  screen.className = "auth-screen";
  screen.innerHTML =
    '<div class="auth-box">' +
    '<h2 class="auth-title"></h2>' +
    '<p class="auth-sub"></p>' +
    '<form class="auth-form" novalidate>' +
    '<label for="auth-email">Email</label>' +
    '<input type="email" id="auth-email" placeholder="name@example.com" autocomplete="email">' +
    '<label for="auth-password">Password</label>' +
    '<input type="password" id="auth-password" placeholder="At least ' + MIN_PASSWORD + ' characters" autocomplete="off">' +
    '<p class="auth-error" role="alert"></p>' +
    '<button type="submit" class="auth-submit"></button>' +
    "</form>" +
    '<p class="auth-switch"><a href="#" class="auth-switch-link"></a></p>' +
    "</div>";
  document.body.appendChild(screen);

  const titleEl = screen.querySelector(".auth-title");
  const subEl = screen.querySelector(".auth-sub");
  const form = screen.querySelector(".auth-form");
  const emailInput = screen.querySelector("#auth-email");
  const passInput = screen.querySelector("#auth-password");
  const errorEl = screen.querySelector(".auth-error");
  const submitBtn = screen.querySelector(".auth-submit");
  const switchLink = screen.querySelector(".auth-switch-link");

  // ---------- Sign out link in the header ----------
  const nav = document.querySelector("nav");
  const signOutLink = document.createElement("a");
  signOutLink.href = "#";
  signOutLink.id = "signout-link";
  signOutLink.textContent = "Sign out";
  signOutLink.style.display = "none";
  if (nav) nav.appendChild(signOutLink);

  // ---------- Screens ----------
  let mode = "signup"; // "signup" or "signin"

  function showMode(newMode, message) {
    mode = newMode;
    errorEl.textContent = "";
    errorEl.classList.remove("ok");
    passInput.value = "";

    if (mode === "signup") {
      titleEl.textContent = "Create your account";
      subEl.textContent = "Sign up to start shopping at Jhudiel Motor Oil.";
      submitBtn.textContent = "Sign up";
      switchLink.textContent = "Already have an account? Sign in";
    } else {
      titleEl.textContent = "Welcome back";
      subEl.textContent = "Sign in to continue.";
      submitBtn.textContent = "Sign in";
      switchLink.textContent = "No account yet? Sign up";
    }

    if (message) {
      errorEl.textContent = message;
      errorEl.classList.add("ok");
    }
  }

  function openScreen() {
    // First visit goes to sign up, returning visitors go to sign in
    const hasAccount = !!read(ACCOUNT_KEY);
    showMode(hasAccount ? "signin" : "signup");
    if (hasAccount) emailInput.value = read(ACCOUNT_KEY);
    screen.classList.add("open");
    document.body.style.overflow = "hidden";
    signOutLink.style.display = "none";
    emailInput.focus();
  }

  function closeScreen(email) {
    screen.classList.remove("open");
    document.body.style.overflow = "";
    signOutLink.style.display = "";
    signOutLink.title = "Signed in as " + email;
  }

  // ---------- Events ----------
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    const password = passInput.value;

    errorEl.classList.remove("ok");

    if (!isValidEmail(email)) {
      errorEl.textContent = "Please enter a valid email, like name@example.com.";
      emailInput.focus();
      return;
    }

    if (password.length < MIN_PASSWORD) {
      errorEl.textContent = "Password must be at least " + MIN_PASSWORD + " characters.";
      passInput.focus();
      return;
    }

    if (mode === "signup") {
      // Save the email only (never the password), then ask the user to sign in
      write(ACCOUNT_KEY, email);
      showMode("signin", "Account created! Now sign in.");
      emailInput.value = email;
      passInput.focus();
    } else {
      write(SESSION_KEY, email);
      closeScreen(email);
    }
  });

  switchLink.addEventListener("click", (e) => {
    e.preventDefault();
    showMode(mode === "signup" ? "signin" : "signup");
  });

  signOutLink.addEventListener("click", (e) => {
    e.preventDefault();
    remove(SESSION_KEY);
    emailInput.value = "";
    openScreen();
  });

  // ---------- Start ----------
  const signedInAs = read(SESSION_KEY);
  if (signedInAs) {
    closeScreen(signedInAs);
  } else {
    openScreen();
  }
})();
