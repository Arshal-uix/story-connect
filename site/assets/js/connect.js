/* Meta Embedded Signup. The one-time code goes to the backend, which exchanges it using the app secret. */
(() => {
  const cfg = window.STORY_CONNECT, btn = document.getElementById("fb-connect"), box = document.getElementById("connect-status");
  const label = btn.lastElementChild, idle = label.textContent;
  let account = null, code = null, outcome = null, timer = 0, sending = false, sdkFailed = false;

  const say = (text, contact) => {
    box.textContent = text + (contact ? " " : "");
    if (contact) {
      const a = document.createElement("a");
      a.href = "../contact/"; a.textContent = "Contact us";
      box.append(a, ".");
    }
    box.hidden = false;
  };
  const busy = on => { btn.disabled = on; label.textContent = on ? "Connecting…" : idle; };

  if (cfg.configId) {
    window.fbAsyncInit = () => FB.init({ appId: cfg.appId, autoLogAppEvents: false, xfbml: false, version: cfg.graphVersion });
    const s = document.createElement("script");
    s.src = "https://connect.facebook.net/en_US/sdk.js"; s.async = true; s.crossOrigin = "anonymous";
    s.onerror = () => { sdkFailed = true; };
    document.head.append(s);
  }

  addEventListener("message", e => {
    let host = "";
    try { host = new URL(e.origin).hostname; } catch { return; }
    if (host !== "facebook.com" && !host.endsWith(".facebook.com")) return;
    let m;
    try { m = JSON.parse(e.data); } catch { return; }
    if (!m || m.type !== "WA_EMBEDDED_SIGNUP") return;
    if (String(m.event).startsWith("FINISH")) { account = m.data || {}; send(); }
    else outcome = m.event;
  });

  /* The account details and the code arrive separately, in either order */
  async function send() {
    if (!code || !account || sending) return;
    sending = true;
    clearTimeout(timer);
    try {
      const r = await fetch(cfg.connectEndpoint, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          waba_id: account.waba_id,
          phone_number_id: account.phone_number_id || null,
          business_id: account.business_id || null,
          mode: document.querySelector("[name=mode]:checked").value
        })
      });
      if (!r.ok) throw new Error(r.status);
      location.href = "success/";
    } catch {
      sending = false; code = null; account = null;
      busy(false);
      say("We could not finish the connection. Nothing was sent to your customers. Please try again, or get help.", true);
    }
  }

  btn.addEventListener("click", () => {
    box.hidden = true;
    if (!cfg.configId) return say("New connections are not open on this page yet. We can set up your number with you.", true);
    if (sdkFailed) return say("Facebook could not load. Turn off any ad or tracker blocker for this page, then reload and try again.");
    if (!window.FB) return say("Facebook is still loading. Please try again in a few seconds.");
    code = account = outcome = null;
    const extras = { setup: {} };
    if (document.querySelector("[name=mode]:checked").value === "app") {
      extras.featureType = "whatsapp_business_app_onboarding";
      extras.sessionInfoVersion = "3";
    }
    busy(true);
    FB.login(res => {
      if (res.authResponse && res.authResponse.code) {
        code = res.authResponse.code;
        timer = setTimeout(() => {
          if (sending) return;
          busy(false);
          say("We did not receive your account details from Meta. Please try again.", true);
        }, 15000);
        return send();
      }
      busy(false);
      say(outcome === "ERROR"
        ? "Meta reported a problem during sign-up. Please try again in a few minutes."
        : "The sign-up was closed before it finished. You can start again whenever you are ready.");
    }, { config_id: cfg.configId, response_type: "code", override_default_response_type: true, extras });
  });
})();
