import { renderShell } from "../main";

export function renderLoginPage(message?: string): string {
  return renderShell(
    "Login",
    `<section class="panel">
      <h1>Sign in</h1>
      ${message ? `<p class="muted">${message}</p>` : ""}
      <form id="login-form" class="stack">
        <label>Email <input type="email" name="email" required></label>
        <label>Password <input type="password" name="password" required></label>
        <button type="submit">Sign in</button>
      </form>
    </section>
    <script>
      const form = document.getElementById("login-form");
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const body = Object.fromEntries(new FormData(form).entries());
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        });
        if (response.ok) {
          window.location.href = "/ops/releases";
          return;
        }
        const payload = await response.json();
        alert(payload?.error?.message ?? "Login failed.");
      });
    </script>`,
  );
}
