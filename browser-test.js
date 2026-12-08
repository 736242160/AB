const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9333;
const profile = path.join(os.tmpdir(), `qiyecamp-cdp-${Date.now()}`);
const chrome = spawn(chromePath, [
  "--headless",
  "--no-sandbox",
  "--disable-gpu",
  "--disable-software-rasterizer",
  "--disable-dev-shm-usage",
  "--window-size=1440,1000",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  "http://127.0.0.1:4173",
], { stdio: "ignore", windowsHide: true });

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getTarget() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json`);
      const targets = await response.json();
      const page = targets.find((target) => target.type === "page" && target.url.includes("127.0.0.1:4173"));
      if (page) return page;
    } catch {
      // Chrome may still be starting.
    }
    await wait(150);
  }
  throw new Error("Chrome DevTools did not start");
}

async function run() {
  const target = await getTarget();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  const pageErrors = [];
  let sequence = 0;

  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.method === "Runtime.exceptionThrown") {
      pageErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    }
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  });

  function send(method, params = {}) {
    sequence += 1;
    return new Promise((resolve, reject) => {
      pending.set(sequence, { resolve, reject });
      socket.send(JSON.stringify({ id: sequence, method, params }));
    });
  }

  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || "Browser evaluation failed");
    }
    return result.result.value;
  }

  async function capture(fileName) {
    const screenshot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    fs.writeFileSync(path.join(__dirname, fileName), Buffer.from(screenshot.data, "base64"));
  }

  await send("Runtime.enable");
  await send("Page.enable");
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const ready = await evaluate(`Boolean(document.querySelector(".site-card"))`);
    if (ready) break;
    await wait(100);
  }

  const initial = await evaluate(`(() => {
    return {
      cards: document.querySelectorAll(".site-card").length,
      available: document.querySelectorAll('.site-card[data-status="available"]').length,
      page: document.querySelector(".page.active")?.id,
    };
  })()`);
  if (initial.cards !== 18 || initial.available !== 8 || initial.page !== "page-map") {
    throw new Error(`Initial map failed: ${JSON.stringify(initial)}`);
  }

  await evaluate(`document.querySelector("#newReservationTopBtn").click()`);
  const modalOpened = await evaluate(`document.querySelector("#modalBackdrop").classList.contains("open")`);
  if (!modalOpened) throw new Error("Reservation modal did not open");
  await capture("preview-reservation-modal.png");

  await evaluate(`(() => {
    const form = document.querySelector("#reservationForm");
    form.elements.guest.value = "流程测试住客";
    form.elements.phone.value = "13800001234";
    form.elements.plate.value = "苏A·TEST1";
    form.elements.vehicle.value = "测试房车 · 8m";
    form.elements.people.value = "2";
    form.elements.eta.value = "16:45";
    form.elements.special.value = "需要 32A 电源";
    form.requestSubmit();
  })()`);
  await wait(350);

  const afterReservation = await evaluate(`(() => {
    const saved = JSON.parse(localStorage.getItem("qiyecamp-state-v1"));
    return {
      created: saved.reservations.some((item) => item.guest === "流程测试住客"),
      status: saved.reservations.find((item) => item.guest === "流程测试住客")?.status,
      site: saved.reservations.find((item) => item.guest === "流程测试住客")?.siteId,
      modalClosed: !document.querySelector("#modalBackdrop").classList.contains("open"),
      toast: document.querySelector("#toastText").textContent,
    };
  })()`);
  if (!afterReservation.created || afterReservation.status !== "scheduled" || !afterReservation.modalClosed) {
    throw new Error(`Reservation flow failed: ${JSON.stringify(afterReservation)}`);
  }

  const futureAvailability = await evaluate(`(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    const value = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    const input = document.querySelector("#availabilityDate");
    input.value = value;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return document.querySelectorAll('.site-card[data-status="available"]').length;
  })()`);
  if (futureAvailability !== 15) {
    throw new Error(`Date availability failed: ${futureAvailability}`);
  }

  await evaluate(`document.querySelector('.nav-item[data-page="arrivals"]').click()`);
  await wait(100);
  await evaluate(`document.querySelector('.arrival-row[data-arrival-id="QY-02"]').click()`);
  await wait(100);
  const drawer = await evaluate(`(() => {
    const text = document.querySelector("#drawerContent").textContent;
    return {
      open: document.querySelector("#drawer").classList.contains("open"),
      hasEntrance: text.includes("推荐入口") && text.includes("灰水排放位置"),
      hasQuiet: text.includes("夜间安静时间"),
    };
  })()`);
  if (!drawer.open || !drawer.hasEntrance || !drawer.hasQuiet) {
    throw new Error(`Entrance instructions failed: ${JSON.stringify(drawer)}`);
  }
  await capture("preview-arrival-drawer.png");

  await evaluate(`document.querySelector("#markArrivedBtn").click()`);
  await wait(180);
  const arrivalStatus = await evaluate(`JSON.parse(localStorage.getItem("qiyecamp-state-v1")).reservations.find((item) => item.id === "QY-02").status`);
  if (arrivalStatus !== "arrived") throw new Error(`Arrival update failed: ${arrivalStatus}`);

  await evaluate(`document.querySelector("#drawerBackdrop").click()`);
  await evaluate(`document.querySelector("#waitlistTopBtn").click()`);
  await evaluate(`(() => {
    const form = document.querySelector("#waitlistForm");
    form.elements.guest.value = "候补测试住客";
    form.elements.plate.value = "苏A·WAIT1";
    form.requestSubmit();
  })()`);
  await wait(180);
  const waitlist = await evaluate(`(() => {
    const saved = JSON.parse(localStorage.getItem("qiyecamp-state-v1"));
    const entry = saved.reservations.find((item) => item.guest === "候补测试住客");
    return {
      created: Boolean(entry),
      status: entry?.status,
      partner: entry?.partnerName,
      confirmation: document.querySelector("#modalContent").textContent.includes("候补已登记"),
      navigation: document.querySelector("#navCopyBox")?.textContent.includes("导航地址"),
    };
  })()`);
  if (!waitlist.created || waitlist.status !== "waitlisted" || !waitlist.confirmation || !waitlist.navigation) {
    throw new Error(`Waitlist flow failed: ${JSON.stringify(waitlist)}`);
  }
  await capture("preview-waitlist.png");

  await evaluate(`document.querySelector("#modalContent [data-close-modal]").click()`);
  await wait(220);
  const waitlistClosed = await evaluate(`!document.querySelector("#modalBackdrop").classList.contains("open")`);
  if (!waitlistClosed) throw new Error("Waitlist confirmation modal did not close");
  await evaluate(`document.querySelector('.nav-item[data-page="map"]').click()`);
  await wait(80);
  await evaluate(`document.querySelector('.site-card[data-site-id="A03"]').click()`);
  await wait(80);
  await evaluate(`document.querySelector("#editSiteBtn").click()`);
  await wait(80);
  const editPrep = await evaluate(`(() => {
    const form = document.querySelector("#editSiteForm");
    return {
      modalOpen: document.querySelector("#modalBackdrop").classList.contains("open"),
      formExists: Boolean(form),
      fieldNames: form ? [...form.elements].map((item) => item.name) : [],
      restroomDistance: form?.elements.restroomDistance?.value,
    };
  })()`);
  await evaluate(`(() => {
    const form = document.querySelector("#editSiteForm");
    form.elements.restroomDistance.value = "115";
    form.elements.electric.value = "16A";
    form.elements.water.value = "公共水口";
    form.querySelector('button[type="submit"]').click();
  })()`);
  await wait(180);
  const siteEdit = await evaluate(`(() => {
    const saved = JSON.parse(localStorage.getItem("qiyecamp-state-v1"));
    const site = saved.sites.find((item) => item.id === "A03");
    return { restroomDistance: site.restroomDistance, electric: site.electric, water: site.water };
  })()`);
  if (siteEdit.restroomDistance !== 115 || siteEdit.electric !== "16A" || siteEdit.water !== "公共水口") {
    throw new Error(`Site editing failed: ${JSON.stringify({ editPrep, siteEdit, pageErrors })}`);
  }

  console.log(JSON.stringify({
    initial,
    afterReservation,
    futureAvailability,
    drawer,
    arrivalStatus,
    waitlist,
    waitlistClosed,
    editPrep,
    siteEdit,
  }, null, 2));
  socket.close();
}

run()
  .catch((error) => {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    chrome.kill();
    await wait(150);
    try {
      fs.rmSync(profile, { recursive: true, force: true });
    } catch {
      // Chrome may release the profile directory after the parent process exits.
    }
  });
