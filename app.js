(() => {
  "use strict";

  const STORAGE_KEY = "qiyecamp-state-v1";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const pad = (value) => String(value).padStart(2, "0");
  const toISODate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const dateFromISO = (value) => new Date(`${value}T12:00:00`);
  const addDays = (value, days) => {
    const date = typeof value === "string" ? dateFromISO(value) : new Date(value);
    date.setDate(date.getDate() + days);
    return toISODate(date);
  };
  const today = toISODate(new Date());
  const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const escapeHTML = (value = "") => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  function formatDate(value, options = {}) {
    const date = dateFromISO(value);
    const label = `${date.getMonth() + 1}月${date.getDate()}日`;
    return options.withWeekday ? `${label} · ${weekdays[date.getDay()]}` : label;
  }

  function formatFullDate(value) {
    const date = dateFromISO(value);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${weekdays[date.getDay()]}`;
  }

  function relativeDateLabel(value) {
    if (value === today) return "今天";
    if (value === addDays(today, 1)) return "明天";
    if (value === addDays(today, -1)) return "昨天";
    return weekdays[dateFromISO(value).getDay()];
  }

  function initials(name) {
    return escapeHTML(String(name || "客").slice(-1));
  }

  const icons = {
    calendar: '<svg><use href="#i-calendar"></use></svg>',
    water: '<svg><use href="#i-water"></use></svg>',
    power: '<svg><use href="#i-power"></use></svg>',
    toilet: '<svg><use href="#i-toilet"></use></svg>',
    trailer: '<svg><use href="#i-trailer"></use></svg>',
    clock: '<svg><use href="#i-clock"></use></svg>',
    route: '<svg><use href="#i-route"></use></svg>',
    location: '<svg><use href="#i-location"></use></svg>',
    trash: '<svg><use href="#i-trash"></use></svg>',
    volume: '<svg><use href="#i-volume"></use></svg>',
    alert: '<svg><use href="#i-alert"></use></svg>',
    check: '<svg><use href="#i-check"></use></svg>',
    copy: '<svg><use href="#i-copy"></use></svg>',
    print: '<svg><use href="#i-print"></use></svg>',
    edit: '<svg><use href="#i-edit"></use></svg>',
    phone: '<svg><use href="#i-phone"></use></svg>',
  };

  function buildSeedState() {
    const sites = [
      { id: "A01", zone: "A", area: "湖景营位", sizeLength: 8.5, sizeWidth: 4.0, electric: "32A", water: "独立水口", trailerFit: true, trailerLimit: 9, restroomDistance: 80, baseStatus: "available", baseOccupied: null },
      { id: "A02", zone: "A", area: "湖景营位", sizeLength: 8.0, sizeWidth: 4.2, electric: "32A", water: "独立水口", trailerFit: true, trailerLimit: 8.5, restroomDistance: 95, baseStatus: "available", baseOccupied: { guest: "徐远舟", plate: "苏A·6P17K", vehicle: "福特全顺 C 型", people: 2, until: "明日 11:00" } },
      { id: "A03", zone: "A", area: "湖景营位", sizeLength: 7.5, sizeWidth: 4.0, electric: "16A", water: "公共水口", trailerFit: false, trailerLimit: 0, restroomDistance: 120, baseStatus: "available", baseOccupied: null },
      { id: "A04", zone: "A", area: "湖景营位", sizeLength: 9.0, sizeWidth: 4.5, electric: "32A", water: "独立水口", trailerFit: true, trailerLimit: 10, restroomDistance: 65, baseStatus: "available", baseOccupied: null },
      { id: "A05", zone: "A", area: "湖景营位", sizeLength: 8.0, sizeWidth: 4.0, electric: "32A", water: "独立水口", trailerFit: true, trailerLimit: 8.5, restroomDistance: 105, baseStatus: "available", baseOccupied: null },
      { id: "A06", zone: "A", area: "湖景营位", sizeLength: 7.0, sizeWidth: 3.8, electric: "16A", water: "公共水口", trailerFit: false, trailerLimit: 0, restroomDistance: 140, baseStatus: "available", baseOccupied: null },
      { id: "B01", zone: "B", area: "林间营位", sizeLength: 8.2, sizeWidth: 4.2, electric: "32A", water: "独立水口", trailerFit: true, trailerLimit: 9, restroomDistance: 180, baseStatus: "available", baseOccupied: null },
      { id: "B02", zone: "B", area: "林间营位", sizeLength: 7.8, sizeWidth: 4.0, electric: "16A", water: "公共水口", trailerFit: true, trailerLimit: 8.5, restroomDistance: 200, baseStatus: "available", baseOccupied: null },
      { id: "B03", zone: "B", area: "林间营位", sizeLength: 8.0, sizeWidth: 4.0, electric: "32A", water: "独立水口", trailerFit: false, trailerLimit: 0, restroomDistance: 165, baseStatus: "available", baseOccupied: null },
      { id: "B04", zone: "B", area: "林间营位", sizeLength: 9.2, sizeWidth: 4.6, electric: "32A", water: "独立水口", trailerFit: true, trailerLimit: 10.5, restroomDistance: 220, baseStatus: "available", baseOccupied: null },
      { id: "B05", zone: "B", area: "林间营位", sizeLength: 8.4, sizeWidth: 4.2, electric: "16A", water: "独立水口", trailerFit: true, trailerLimit: 9, restroomDistance: 190, baseStatus: "available", baseOccupied: null },
      { id: "B06", zone: "B", area: "林间营位", sizeLength: 7.4, sizeWidth: 3.8, electric: "16A", water: "公共水口", trailerFit: false, trailerLimit: 0, restroomDistance: 235, baseStatus: "available", baseOccupied: null },
      { id: "C01", zone: "C", area: "草坪营位", sizeLength: 8.8, sizeWidth: 4.4, electric: "32A", water: "独立水口", trailerFit: true, trailerLimit: 10, restroomDistance: 110, baseStatus: "available", baseOccupied: null },
      { id: "C02", zone: "C", area: "草坪营位", sizeLength: 8.0, sizeWidth: 4.0, electric: "16A", water: "公共水口", trailerFit: true, trailerLimit: 8.5, restroomDistance: 90, baseStatus: "available", baseOccupied: null },
      { id: "C03", zone: "C", area: "草坪营位", sizeLength: 7.2, sizeWidth: 3.8, electric: "16A", water: "公共水口", trailerFit: false, trailerLimit: 0, restroomDistance: 75, baseStatus: "available", baseOccupied: null },
      { id: "C04", zone: "C", area: "草坪营位", sizeLength: 9.0, sizeWidth: 4.5, electric: "32A", water: "独立水口", trailerFit: true, trailerLimit: 10, restroomDistance: 125, baseStatus: "available", baseOccupied: null },
      { id: "C05", zone: "C", area: "草坪营位", sizeLength: 8.1, sizeWidth: 4.1, electric: "32A", water: "独立水口", trailerFit: true, trailerLimit: 9, restroomDistance: 145, baseStatus: "available", baseOccupied: null },
      { id: "C06", zone: "C", area: "草坪营位", sizeLength: 8.5, sizeWidth: 4.2, electric: "16A", water: "独立水口", trailerFit: true, trailerLimit: 9, restroomDistance: 160, baseStatus: "maintenance", baseOccupied: null },
    ];

    const arrivals = [
      { id: "QY-01", guest: "陈可", phone: "138 2176 4062", plate: "沪A·83Q27", vehicle: "上汽大通 RV80", vehicleType: "C 型房车", length: 8.2, siteId: "A03", date: today, eta: "11:20", people: 3, status: "arrived", special: "需要 16A 外接电源，带宠物一只" },
      { id: "QY-02", guest: "周荻", phone: "186 0251 9390", plate: "苏A·D527H", vehicle: "依维柯 欧胜", vehicleType: "C 型房车", length: 7.6, siteId: "A01", date: today, eta: "13:40", people: 2, status: "scheduled", special: "靠近卫生间，提前预留引水管" },
      { id: "QY-03", guest: "赵野", phone: "139 5188 3601", plate: "皖A·9K21M", vehicle: "大通 V90", vehicleType: "B 型房车", length: 5.9, siteId: "B02", date: today, eta: "14:10", people: 2, status: "scheduled", special: "无" },
      { id: "QY-04", guest: "苏晴", phone: "137 7082 1559", plate: "苏A·F817L", vehicle: "长城炮 + 拖挂", vehicleType: "拖挂房车", length: 10.2, siteId: "C01", date: today, eta: "15:00", people: 4, status: "delayed", special: "前方拥堵，预计晚 45 分钟；需要倒车协助" },
      { id: "QY-05", guest: "罗一川", phone: "158 2190 4772", plate: "浙A·M68R2", vehicle: "奔驰 斯宾特", vehicleType: "B 型房车", length: 6.8, siteId: "A05", date: today, eta: "16:30", people: 2, status: "scheduled", special: "带一只中型犬，需远离其他宠物" },
      { id: "QY-06", guest: "程望", phone: "180 2129 0344", plate: "鲁A·V37C8", vehicle: "宇通 C530", vehicleType: "C 型房车", length: 7.9, siteId: "B05", date: today, eta: "17:15", people: 3, status: "scheduled", special: "有一位老人随行，尽量少走台阶" },
      { id: "QY-07", guest: "许青禾", phone: "135 0512 6298", plate: "苏E·3D91P", vehicle: "福特全顺", vehicleType: "B 型房车", length: 6.1, siteId: "C04", date: today, eta: "18:10", people: 2, status: "arrived", special: "需要灰水排放位置说明" },
      { id: "QY-08", guest: "沈越", phone: "189 5190 2207", plate: "京A·7N56Q", vehicle: "隆翠 哆啡 C", vehicleType: "C 型房车", length: 8.7, siteId: "B06", date: today, eta: "19:20", people: 3, status: "scheduled", special: "夜间安静后到店，请保留入口灯" },
    ];

    const futureSeeds = [
      { day: 1, guest: "江寻", plate: "苏A·7T18C", vehicle: "大通 V100", vehicleType: "B 型房车", length: 6.6, siteId: "A01", eta: "14:00", people: 2, special: "需要独立水口" },
      { day: 1, guest: "顾念", plate: "浙B·3J91K", vehicle: "拖挂 460S", vehicleType: "拖挂房车", length: 9.4, siteId: "B04", eta: "16:30", people: 3, special: "需要倒车协助" },
      { day: 2, guest: "唐糖", plate: "皖A·28M06", vehicle: "依维柯 聚运", vehicleType: "C 型房车", length: 7.8, siteId: "C05", eta: "15:20", people: 4, special: "带两位儿童" },
      { day: 3, guest: "魏林", plate: "沪C·9L71D", vehicle: "福特全顺", vehicleType: "B 型房车", length: 5.8, siteId: "A04", eta: "13:40", people: 2, special: "无" },
      { day: 3, guest: "谢舟", plate: "苏A·2P19F", vehicle: "长城炮 + 拖挂", vehicleType: "拖挂房车", length: 9.8, siteId: "B01", eta: "17:10", people: 3, special: "需要 32A 电源" },
    ].map((item, index) => ({
      ...item,
      id: `QY-F${pad(index + 1)}`,
      phone: "139 0000 0000",
      date: addDays(today, item.day),
      status: "scheduled",
    }));

    const reservations = [...arrivals, ...futureSeeds];
    return {
      version: 1,
      sites,
      reservations,
      arrivalSequence: 9,
      availabilityDate: today,
      notes: [
        "C06 淋浴间漏水，工程队周四上午到场。",
        "提前联系明晚的拖挂住客，预留 B04 倒车空间。",
        "山泉水补给车周日 08:30 到营地。",
      ],
      settings: {
        campName: "栖野营地",
        speedLimit: "10 km/h",
        quietHours: "22:00–次日 07:00",
        grayWater: "综合服务区东侧 · 蓝色灰水桩",
        trashPoint: "卫浴栋北侧 · 分类投放站",
      },
    };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.version === 1 && Array.isArray(parsed.sites) && Array.isArray(parsed.reservations)) {
          return parsed;
        }
      }
    } catch (error) {
      console.warn("无法读取本地数据，将使用演示数据。", error);
    }
    return buildSeedState();
  }

  let state = loadState();
  let currentPage = "map";
  let mapFilter = "all";
  let arrivalFilter = "all";
  let toastTimer = null;
  let currentArrivalId = null;
  let currentSiteId = null;

  const partners = [
    {
      id: "huajian",
      name: "花间谷房车营地",
      distance: 4.2,
      minutes: 9,
      spaces: 2,
      limit: "10 m",
      power: "32A 水电齐全",
      address: "栖霞区桦墅村花间谷路 18 号",
      route: "出栖野营地主门左转 → 沿湖堤路行驶 1.8 km → 过石桥后右转 → 从花间谷营地东门进入",
    },
    {
      id: "songfeng",
      name: "松风林场营地",
      distance: 6.8,
      minutes: 14,
      spaces: 3,
      limit: "9 m",
      power: "16A 水电齐全",
      address: "江宁区林场路松风片区 7 号",
      route: "出主门右转 → 沿栖林公路向北 3.6 km → 看到林场防火牌后左转 → 直行至松风营地南门",
    },
    {
      id: "xiqiao",
      name: "溪桥公园营地",
      distance: 9.1,
      minutes: 18,
      spaces: 1,
      limit: "7.5 m",
      power: "16A 市电 · 公共水口",
      address: "栖霞区溪桥路滨河公园 3 号停车场",
      route: "出主门左转 → 沿湖堤路直行 4.2 km → 转入溪桥路 → 公园北门入园后沿蓝色导视行驶",
    },
  ];

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("本地数据保存失败。", error);
    }
  }

  function showToast(message) {
    $("#toastText").textContent = message;
    $("#toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2400);
  }

  async function copyText(text, successMessage = "已复制到剪贴板") {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    showToast(successMessage);
  }

  function getSite(siteId) {
    return state.sites.find((site) => site.id === siteId);
  }

  function getReservation(id) {
    return state.reservations.find((reservation) => reservation.id === id);
  }

  function reservationsForDate(date) {
    return state.reservations.filter((reservation) =>
      reservation.date === date &&
      reservation.status !== "cancelled" &&
      reservation.status !== "waitlisted"
    );
  }

  function availableSitesForDate(date) {
    return state.sites.filter((site) => {
      if (site.baseStatus === "maintenance") return false;
      if (date === today && site.baseOccupied) return false;
      return !reservationsForDate(date).some((reservation) => reservation.siteId === site.id);
    });
  }

  function bookingForSite(siteId, date) {
    return reservationsForDate(date).find((reservation) => reservation.siteId === siteId) || null;
  }

  function getSiteState(site, date) {
    if (site.baseStatus === "maintenance") return "maintenance";
    const reservation = bookingForSite(site.id, date);
    if (reservation) return reservation.status === "arrived" ? "occupied" : "reserved";
    if (date === today && site.baseOccupied) return "occupied";
    return "available";
  }

  function siteStateLabel(siteState) {
    return {
      available: "可预约",
      occupied: "已入住",
      reserved: "已预订",
      maintenance: "维护中",
    }[siteState];
  }

  function arrivalStatusLabel(status) {
    return {
      scheduled: "未到",
      arrived: "已到",
      delayed: "延迟",
      waitlisted: "候补",
      cancelled: "已取消",
    }[status] || status;
  }

  function sortByETA(list) {
    return [...list].sort((a, b) => a.eta.localeCompare(b.eta));
  }

  function renderMap() {
    $("#availabilityDate").value = state.availabilityDate;
    $("#dateLabel").textContent = `${relativeDateLabel(state.availabilityDate)} · ${formatDate(state.availabilityDate, { withWeekday: true })}`;

    const statuses = state.sites.map((site) => ({ site, siteState: getSiteState(site, state.availabilityDate) }));
    const available = statuses.filter((item) => item.siteState === "available").length;
    const occupied = statuses.filter((item) => item.siteState === "occupied").length;
    const reserved = statuses.filter((item) => item.siteState === "reserved").length;
    const maintenance = statuses.filter((item) => item.siteState === "maintenance").length;
    const used = occupied + reserved;
    const percent = Math.round((available / state.sites.length) * 100);

    $("#countAll").textContent = state.sites.length;
    $("#countAvailable").textContent = available;
    $("#countOccupied").textContent = used;
    $("#countMaintenance").textContent = maintenance;
    $("#availableNavBadge").textContent = available;
    $("#availabilityCount").textContent = available;
    $("#availabilityPercent").textContent = `${percent}%`;
    $("#availabilityRing").style.background = `conic-gradient(var(--forest) ${percent}%, #d9ded5 0)`;

    const dailyBookings = reservationsForDate(state.availabilityDate);
    if (state.availabilityDate === today) {
      $("#availabilitySub").textContent = `今日入园 ${dailyBookings.length} 辆 · 到店高峰 15:00–17:00`;
    } else {
      $("#availabilitySub").textContent = `已有 ${dailyBookings.length} 个预约 · 点击任一营位查看或预订`;
    }

    ["A", "B", "C"].forEach((zone) => {
      const container = $(`#zone${zone}`);
      container.innerHTML = state.sites
        .filter((site) => site.zone === zone)
        .map((site) => {
          const siteState = getSiteState(site, state.availabilityDate);
          const booking = bookingForSite(site.id, state.availabilityDate);
          const baseGuest = state.availabilityDate === today ? site.baseOccupied : null;
          const guestName = booking?.guest || baseGuest?.guest;
          const guestLine = guestName
            ? `<div class="site-guest">住客 <strong>${escapeHTML(guestName)}</strong></div>`
            : siteState === "maintenance"
              ? '<div class="site-guest">设备检修 <strong>暂停开放</strong></div>'
              : '<div class="site-empty">点击查看并预约</div>';
          return `
            <button class="site-card status-${siteState}" data-site-id="${site.id}" data-status="${siteState}">
              <div class="site-top">
                <span class="site-code">${site.id}</span>
                <i class="site-status-dot"></i>
              </div>
              <div class="site-status-text">${siteStateLabel(siteState)}</div>
              <div class="site-size">${site.sizeLength} × ${site.sizeWidth} m</div>
              <div class="site-specs">
                <span class="site-spec">${icons.power}${site.electric}</span>
                <span class="site-spec">${icons.water}${site.water === "独立水口" ? "独水" : site.water === "公共水口" ? "公水" : "无水"}</span>
                <span class="site-spec">${icons.toilet}${site.restroomDistance}m</span>
              </div>
              ${guestLine}
            </button>
          `;
        })
        .join("");
    });

    $$(".site-card").forEach((card) => {
      card.addEventListener("click", () => openSiteDrawer(card.dataset.siteId));
    });
    applyMapFilter();
    renderArrivalBadge();
  }

  function applyMapFilter() {
    $$(".site-card").forEach((card) => {
      let visible = true;
      if (mapFilter === "available") visible = card.dataset.status === "available";
      if (mapFilter === "occupied") visible = ["occupied", "reserved"].includes(card.dataset.status);
      if (mapFilter === "maintenance") visible = card.dataset.status === "maintenance";
      card.classList.toggle("filtered-out", !visible);
    });
  }

  function renderArrivalBadge() {
    const pending = reservationsForDate(today).filter((reservation) => ["scheduled", "delayed"].includes(reservation.status)).length;
    $("#arrivalNavDot").style.display = pending ? "block" : "none";
  }

  function getArrivalsForDate(date) {
    return sortByETA(reservationsForDate(date).filter((reservation) =>
      ["scheduled", "arrived", "delayed"].includes(reservation.status)
    ));
  }

  function renderArrivals() {
    const arrivalDate = $("#arrivalDate").value || today;
    $("#arrivalDate").value = arrivalDate;
    const allRows = getArrivalsForDate(arrivalDate);
    const counts = {
      scheduled: allRows.filter((item) => item.status === "scheduled").length,
      arrived: allRows.filter((item) => item.status === "arrived").length,
      delayed: allRows.filter((item) => item.status === "delayed").length,
    };

    $("#statPending").textContent = counts.scheduled;
    $("#statArrived").textContent = counts.arrived;
    $("#statDelayed").textContent = counts.delayed;
    $("#statGuests").textContent = allRows.reduce((sum, item) => sum + Number(item.people || 0), 0);
    $("#tabAllCount").textContent = allRows.length;
    $("#tabPendingCount").textContent = counts.scheduled;
    $("#tabArrivedCount").textContent = counts.arrived;
    $("#tabDelayedCount").textContent = counts.delayed;

    renderArrivalRows();
  }

  function renderArrivalRows() {
    const arrivalDate = $("#arrivalDate").value || today;
    const keyword = $("#arrivalSearch").value.trim().toLowerCase();
    let rows = getArrivalsForDate(arrivalDate);
    if (arrivalFilter !== "all") rows = rows.filter((item) => item.status === arrivalFilter);
    if (keyword) {
      rows = rows.filter((item) =>
        [item.guest, item.plate, item.siteId, item.vehicle].join(" ").toLowerCase().includes(keyword)
      );
    }

    $("#arrivalList").innerHTML = rows.length
      ? rows.map((reservation) => {
        const special = reservation.special && reservation.special !== "无";
        return `
          <div class="arrival-row" data-arrival-id="${reservation.id}" tabindex="0">
            <div class="arrival-time">
              <div class="time-badge"><strong>${reservation.eta}</strong></div>
              <span class="arrival-state ${reservation.status}">${arrivalStatusLabel(reservation.status)}</span>
            </div>
            <div class="guest-cell">
              <div class="guest-avatar">${initials(reservation.guest)}</div>
              <div class="guest-copy">
                <strong>${escapeHTML(reservation.guest)}</strong>
                <span class="plate-tag">${escapeHTML(reservation.plate)}</span>
              </div>
            </div>
            <span class="site-pill"><i></i>${escapeHTML(reservation.siteId)}</span>
            <span class="people-cell">${reservation.people} 人</span>
            <span class="need-cell ${special ? "" : "muted"}">${escapeHTML(special ? reservation.special : "无特殊需求")}</span>
            <svg><use href="#i-chevron"></use></svg>
          </div>
        `;
      }).join("")
      : '<div class="empty-row">没有符合条件的到店记录</div>';

    $$(".arrival-row").forEach((row) => {
      row.addEventListener("click", () => openArrivalDrawer(row.dataset.arrivalId));
      row.addEventListener("keydown", (event) => {
        if (event.key === "Enter") openArrivalDrawer(row.dataset.arrivalId);
      });
    });
  }

  function getSiteGuide(site) {
    const guides = {
      A: {
        entrance: "东侧湖畔入口",
        route: "进入主入口后沿湖岸木栈道向北，经过白色帆布接待亭即到。",
      },
      B: {
        entrance: "南侧林荫入口",
        route: "进入主入口后右转，沿碎石路穿过银杏林，营位在道路左侧。",
      },
      C: {
        entrance: "西侧草坪入口",
        route: "进入主入口后沿草坪外缘向左，经过公共烤火区后按营位号停靠。",
      },
    };
    return guides[site?.zone || "A"];
  }

  function getInstruction(reservation) {
    const site = getSite(reservation.siteId);
    const siteGuide = getSiteGuide(site);
    return {
      entrance: siteGuide.entrance,
      route: siteGuide.route,
      speed: state.settings.speedLimit,
      trash: state.settings.trashPoint,
      grayWater: state.settings.grayWater,
      quiet: state.settings.quietHours,
    };
  }

  function instructionToText(reservation, instruction) {
    return [
      `${state.settings.campName} · 入场说明`,
      `住客：${reservation.guest}（${reservation.plate}）`,
      `营位：${reservation.siteId} · 预计到达 ${reservation.eta}`,
      `推荐入口：${instruction.entrance}`,
      `入园路线：${instruction.route}`,
      `园内限速：${instruction.speed}`,
      `垃圾投放：${instruction.trash}`,
      `灰水排放：${instruction.grayWater}`,
      `夜间安静时间：${instruction.quiet}`,
    ].join("\n");
  }

  function openArrivalDrawer(id) {
    const reservation = getReservation(id);
    if (!reservation) return;
    currentArrivalId = id;
    const site = getSite(reservation.siteId);
    const instruction = getInstruction(reservation);
    const special = reservation.special && reservation.special !== "无" ? reservation.special : "无特殊需求";

    $("#drawerContent").innerHTML = `
      <div class="drawer-head">
        <div>
          <p class="drawer-kicker">到店接待 · ${arrivalStatusLabel(reservation.status)}</p>
          <h2 class="drawer-title">${escapeHTML(reservation.guest)} 的入场说明</h2>
        </div>
        <button class="close-btn" data-close-drawer aria-label="关闭">${icons.alert.replace("#i-alert", "#i-x")}</button>
      </div>
      <div class="drawer-body">
        <div class="detail-hero">
          <div class="detail-avatar">${initials(reservation.guest)}</div>
          <div>
            <h3>${escapeHTML(reservation.guest)} · ${reservation.people} 人</h3>
            <p>${escapeHTML(reservation.vehicleType)} · ${escapeHTML(reservation.vehicle)}</p>
            <div class="detail-tags">
              <span class="tiny-tag">${escapeHTML(reservation.plate)}</span>
              <span class="arrival-state ${reservation.status}">${arrivalStatusLabel(reservation.status)}</span>
            </div>
          </div>
        </div>
        <div class="detail-grid">
          <div class="detail-cell">
            <span>预计到达</span>
            <strong class="large">${reservation.eta}</strong>
          </div>
          <div class="detail-cell">
            <span>分配营位</span>
            <strong class="large">${reservation.siteId}</strong>
          </div>
          <div class="detail-cell">
            <span>入营日期</span>
            <strong>${formatDate(reservation.date, { withWeekday: true })}</strong>
          </div>
          <div class="detail-cell">
            <span>联系电话</span>
            <strong>${escapeHTML(reservation.phone || "未登记")}</strong>
          </div>
        </div>
        <div class="detail-cell">
          <span>特殊需求</span>
          <strong>${escapeHTML(special)}</strong>
        </div>

        <div class="section-title">
          <h3>入场说明</h3>
          <span>${site?.sizeLength || "-"} × ${site?.sizeWidth || "-"} m · ${site?.electric || "-"} · ${site?.water || "-"}</span>
        </div>
        <div class="instruction-card">
          <div class="instruction-top">
            <strong>已为住客生成接待指引</strong>
            <span>${state.settings.campName}</span>
          </div>
          <div class="instruction-list">
            <div class="instruction-item">
              <span class="instruction-icon">${icons.route}</span>
              <div class="instruction-copy">
                <strong>推荐入口 · ${escapeHTML(instruction.entrance)}</strong>
                <span>${escapeHTML(instruction.route)}</span>
              </div>
            </div>
            <div class="instruction-item">
              <span class="instruction-icon">${icons.clock}</span>
              <div class="instruction-copy">
                <strong>园内限速 · ${escapeHTML(instruction.speed)}</strong>
                <span>房车会车时请靠右减速，夜间进入请使用近光灯。</span>
              </div>
            </div>
            <div class="instruction-item">
              <span class="instruction-icon">${icons.trash}</span>
              <div class="instruction-copy">
                <strong>垃圾投放点</strong>
                <span>${escapeHTML(instruction.trash)}</span>
              </div>
            </div>
            <div class="instruction-item">
              <span class="instruction-icon">${icons.water}</span>
              <div class="instruction-copy">
                <strong>灰水排放位置</strong>
                <span>${escapeHTML(instruction.grayWater)}</span>
              </div>
            </div>
            <div class="instruction-item">
              <span class="instruction-icon">${icons.volume}</span>
              <div class="instruction-copy">
                <strong>夜间安静时间</strong>
                <span>${escapeHTML(instruction.quiet)}，请关闭外置音响并降低发电机使用音量。</span>
              </div>
            </div>
          </div>
          <div class="instruction-note">到达入口后如未看到工作人员，请致电 025-8688 2106，并告知营位 ${reservation.siteId}。</div>
        </div>
        <div class="drawer-actions">
          ${reservation.status !== "arrived"
            ? '<button class="btn btn-primary" id="markArrivedBtn">' + icons.check + '标记已到</button>'
            : '<button class="btn btn-ghost" disabled>' + icons.check + '已到店</button>'}
          <button class="btn btn-ghost" id="copyInstructionBtn">${icons.copy}复制说明</button>
        </div>
        <div class="drawer-actions">
          ${reservation.status === "scheduled"
            ? '<button class="btn btn-ghost" id="markDelayedBtn">' + icons.clock + '标记延迟</button>'
            : ""}
          <button class="btn btn-ghost" id="printInstructionBtn">${icons.print}打印入场单</button>
        </div>
      </div>
    `;
    bindDrawerActions(reservation, instruction);
    openDrawer();
  }

  function bindDrawerActions(reservation, instruction) {
    $("[data-close-drawer]")?.addEventListener("click", closeDrawer);
    $("#markArrivedBtn")?.addEventListener("click", () => {
      reservation.status = "arrived";
      saveState();
      renderAll();
      openArrivalDrawer(reservation.id);
      showToast(`${reservation.guest} 已标记为到店`);
    });
    $("#markDelayedBtn")?.addEventListener("click", () => {
      reservation.status = "delayed";
      saveState();
      renderAll();
      openArrivalDrawer(reservation.id);
      showToast(`${reservation.guest} 已标记为延迟`);
    });
    $("#copyInstructionBtn")?.addEventListener("click", () => {
      copyText(instructionToText(reservation, instruction), "入场说明已复制");
    });
    $("#printInstructionBtn")?.addEventListener("click", () => {
      printInstruction(reservation, instruction);
    });
  }

  function printInstruction(reservation, instruction) {
    const printWindow = window.open("", "_blank", "width=760,height=850");
    if (!printWindow) {
      showToast("浏览器阻止了新窗口，请允许弹窗后重试");
      return;
    }
    printWindow.document.write(`
      <!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>入场说明 ${escapeHTML(reservation.id)}</title>
      <style>
        body{font-family:"Microsoft YaHei",sans-serif;color:#17251f;padding:42px;line-height:1.7}
        h1{font-family:"Songti SC",serif;font-size:27px;letter-spacing:2px;margin-bottom:5px}
        .muted{color:#78827b;font-size:11px;margin-bottom:28px}.card{border:1px solid #d8d8cf;border-radius:12px;overflow:hidden}
        .head{background:#173f35;color:#fff;padding:14px 18px;font-weight:bold}.row{padding:12px 18px;border-bottom:1px solid #e6e3da;font-size:12px}
        .row:last-child{border:0}.label{display:block;color:#89918b;font-size:9px;margin-bottom:3px}.code{font-family:monospace}
      </style></head><body>
      <h1>${escapeHTML(state.settings.campName)} · 入场说明</h1>
      <div class="muted">${escapeHTML(reservation.id)} · 打印时间 ${new Date().toLocaleString("zh-CN")}</div>
      <div class="card">
        <div class="head">${escapeHTML(reservation.guest)} · ${escapeHTML(reservation.plate)} · 营位 ${reservation.siteId}</div>
        <div class="row"><span class="label">预计到达</span>${reservation.eta} · ${reservation.people} 人</div>
        <div class="row"><span class="label">推荐入口</span>${escapeHTML(instruction.entrance)}</div>
        <div class="row"><span class="label">入园路线</span>${escapeHTML(instruction.route)}</div>
        <div class="row"><span class="label">园内限速</span>${escapeHTML(instruction.speed)}</div>
        <div class="row"><span class="label">垃圾投放点</span>${escapeHTML(instruction.trash)}</div>
        <div class="row"><span class="label">灰水排放位置</span>${escapeHTML(instruction.grayWater)}</div>
        <div class="row"><span class="label">夜间安静时间</span>${escapeHTML(instruction.quiet)}</div>
        <div class="row"><span class="label">主营地电话</span>025-8688 2106</div>
      </div>
      <script>window.onload=()=>window.print()<\/script>
      </body></html>
    `);
    printWindow.document.close();
  }

  function openSiteDrawer(siteId) {
    const site = getSite(siteId);
    if (!site) return;
    currentSiteId = siteId;
    const siteState = getSiteState(site, state.availabilityDate);
    const booking = bookingForSite(site.id, state.availabilityDate);
    const baseGuest = state.availabilityDate === today ? site.baseOccupied : null;
    const guest = booking?.guest || baseGuest?.guest;
    $("#drawerContent").innerHTML = `
      <div class="drawer-head">
        <div>
          <p class="drawer-kicker">${site.area} · ${siteStateLabel(siteState)}</p>
          <h2 class="drawer-title">${site.id} 营位详情</h2>
        </div>
        <button class="close-btn" data-close-drawer aria-label="关闭">${icons.alert.replace("#i-alert", "#i-x")}</button>
      </div>
      <div class="drawer-body">
        <div class="site-hero">
          <p class="eyebrow">${formatDate(state.availabilityDate, { withWeekday: true })}</p>
          <h2>${site.id}</h2>
          <div class="site-hero-meta">
            <span>${icons.power}${site.electric}</span>
            <span>${icons.water}${site.water}</span>
            <span>${icons.trailer}${site.trailerFit ? `可拖挂 · 上限 ${site.trailerLimit}m` : "不可拖挂"}</span>
          </div>
        </div>
        <div class="detail-spec-grid">
          <div class="detail-spec">${icons.route}<div><span>营位尺寸</span><strong>${site.sizeLength} × ${site.sizeWidth} m</strong></div></div>
          <div class="detail-spec">${icons.toilet}<div><span>离卫生间</span><strong>约 ${site.restroomDistance} m</strong></div></div>
          <div class="detail-spec">${icons.water}<div><span>供水方式</span><strong>${site.water}</strong></div></div>
          <div class="detail-spec">${icons.trailer}<div><span>拖挂适配</span><strong>${site.trailerFit ? `支持，≤ ${site.trailerLimit} m` : "不支持拖挂"}</strong></div></div>
        </div>
        <div class="detail-cell" style="margin-top:9px">
          <span>当日状态 / 当前住客</span>
          <strong>${siteStateLabel(siteState)}${guest ? ` · ${escapeHTML(guest)}` : ""}</strong>
        </div>
        <div class="section-title"><h3>营位维护</h3><span>保存后立即更新营位图</span></div>
        <div class="full-notice">
          ${icons.alert}
          <span>${siteState === "maintenance" ? "该营位正处于维护状态，不会出现在可预约列表中。" : "营位的基础信息可随时调整；已产生的预约不会被覆盖。"}</span>
        </div>
        <div class="drawer-actions">
          <button class="btn btn-primary" id="editSiteBtn">${icons.edit}编辑营位</button>
          <button class="btn btn-ghost" id="reserveSiteBtn" ${siteState !== "available" ? "disabled" : ""}>${icons.calendar}为住客预约</button>
        </div>
        ${siteState !== "available" ? '<button class="btn btn-ghost" id="waitlistSiteBtn" style="width:100%;margin-top:8px">' + icons.route + '安排附近营地候补</button>' : ""}
      </div>
    `;
    $("[data-close-drawer]")?.addEventListener("click", closeDrawer);
    $("#editSiteBtn")?.addEventListener("click", () => openEditSiteModal(site.id));
    $("#reserveSiteBtn")?.addEventListener("click", () => openReservationModal({ date: state.availabilityDate, siteId: site.id }));
    $("#waitlistSiteBtn")?.addEventListener("click", () => openWaitlistModal({ date: state.availabilityDate }));
    openDrawer();
  }

  function openEditSiteModal(siteId) {
    const site = getSite(siteId);
    if (!site) return;
    openModal(`
      <div class="modal-head">
        <div><h2>编辑 ${site.id} 营位</h2><p>维护尺寸、水电、拖挂适配与基础状态。</p></div>
        <button class="close-btn" data-close-modal aria-label="关闭">${icons.alert.replace("#i-alert", "#i-x")}</button>
      </div>
      <form id="editSiteForm">
        <div class="modal-body">
          <div class="form-grid three">
            <div class="field"><label>营位长度（m）</label><input name="sizeLength" type="number" min="4" max="16" step="0.1" required value="${site.sizeLength}"></div>
            <div class="field"><label>营位宽度（m）</label><input name="sizeWidth" type="number" min="2.5" max="8" step="0.1" required value="${site.sizeWidth}"></div>
            <div class="field"><label>离卫生间（m）</label><input name="restroomDistance" type="number" min="0" max="2000" step="5" required value="${site.restroomDistance}"></div>
            <div class="field"><label>供电</label><select name="electric"><option ${site.electric === "32A" ? "selected" : ""}>32A</option><option ${site.electric === "16A" ? "selected" : ""}>16A</option><option ${site.electric === "无" ? "selected" : ""}>无</option></select></div>
            <div class="field"><label>供水</label><select name="water"><option ${site.water === "独立水口" ? "selected" : ""}>独立水口</option><option ${site.water === "公共水口" ? "selected" : ""}>公共水口</option><option ${site.water === "无" ? "selected" : ""}>无</option></select></div>
            <div class="field"><label>基础状态</label><select name="baseStatus"><option value="available" ${site.baseStatus === "available" ? "selected" : ""}>开放预约</option><option value="maintenance" ${site.baseStatus === "maintenance" ? "selected" : ""}>维护中</option></select></div>
            <div class="field"><label>拖挂适配</label><select name="trailerFit"><option value="true" ${site.trailerFit ? "selected" : ""}>支持拖挂</option><option value="false" ${!site.trailerFit ? "selected" : ""}>不支持拖挂</option></select></div>
            <div class="field"><label>拖挂长度上限（m）</label><input name="trailerLimit" type="number" min="0" max="15" step="0.1" value="${site.trailerLimit}"></div>
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-close-modal>取消</button>
          <button type="submit" class="btn btn-primary">保存营位</button>
        </div>
      </form>
    `);
    $("#editSiteForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      Object.assign(site, {
        sizeLength: Number(data.get("sizeLength")),
        sizeWidth: Number(data.get("sizeWidth")),
        restroomDistance: Number(data.get("restroomDistance")),
        electric: data.get("electric"),
        water: data.get("water"),
        baseStatus: data.get("baseStatus"),
        trailerFit: data.get("trailerFit") === "true",
        trailerLimit: Number(data.get("trailerLimit")),
      });
      saveState();
      closeModal();
      renderAll();
      showToast(`${site.id} 营位资料已更新`);
      setTimeout(() => openSiteDrawer(site.id), 120);
    });
  }

  function renderSiteChoices(date, selectedId = "") {
    const availableSites = availableSitesForDate(date);
    if (!availableSites.length) {
      return {
        html: `<div class="full-notice">${icons.alert}<span>所选日期已无可用营位。保存预约时可转为附近合作营地候补。</span></div>`,
        available: [],
      };
    }
    return {
      available: availableSites,
      html: availableSites.map((site, index) => `
        <label class="site-choice-row">
          <input type="radio" name="siteId" value="${site.id}" ${site.id === selectedId || (!selectedId && index === 0) ? "checked" : ""}>
          <span class="site-choice-copy">
            <span class="site-choice-code">${site.id}</span>
            <span>
              <span class="site-choice-meta">${site.area} · ${site.sizeLength} × ${site.sizeWidth}m · ${site.electric} · 距卫浴 ${site.restroomDistance}m</span>
            </span>
          </span>
          <span class="site-choice-fit">${site.trailerFit ? `拖挂 ≤ ${site.trailerLimit}m` : "仅自行式"}</span>
        </label>
      `).join(""),
    };
  }

  function openReservationModal(prefill = {}) {
    closeDrawer();
    const initialDate = prefill.date || state.availabilityDate;
    const choices = renderSiteChoices(initialDate, prefill.siteId);
    openModal(`
      <div class="modal-head">
        <div><h2>新建预约</h2><p>录入住客、车辆和到店安排，保存后自动占用营位。</p></div>
        <button class="close-btn" data-close-modal aria-label="关闭">${icons.alert.replace("#i-alert", "#i-x")}</button>
      </div>
      <form id="reservationForm">
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-section-title">住客信息</div>
            <div class="field"><label>住客姓名 <em>*</em></label><input name="guest" required placeholder="例如：王川" value="${escapeHTML(prefill.guest || "")}"></div>
            <div class="field"><label>手机号码</label><input name="phone" placeholder="用于到店联系" value="${escapeHTML(prefill.phone || "")}"></div>
            <div class="field full"><label>特殊需求</label><textarea name="special" placeholder="例如：靠近卫生间、需要 32A 电源、带宠物、需要倒车协助">${escapeHTML(prefill.special || "")}</textarea></div>
            <div class="form-section-title">预约与车辆</div>
            <div class="field"><label>入营日期 <em>*</em></label><input type="date" name="date" id="reservationDate" required value="${initialDate}"></div>
            <div class="field"><label>预计到达时间 <em>*</em></label><input type="time" name="eta" required value="${prefill.eta || "15:00"}"></div>
            <div class="field"><label>车牌号 <em>*</em></label><input name="plate" required placeholder="例如：苏A·12345" value="${escapeHTML(prefill.plate || "")}"></div>
            <div class="field"><label>车型</label><select name="vehicleType"><option>C 型房车</option><option>B 型房车</option><option>拖挂房车</option><option>自行式 A 型</option><option>其他</option></select></div>
            <div class="field"><label>车辆型号 / 长度</label><input name="vehicle" placeholder="例如：上汽大通 RV80 · 8.2m" value="${escapeHTML(prefill.vehicle || "")}"></div>
            <div class="field"><label>到店人数</label><select name="people"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option><option>6</option></select></div>
            <div class="form-section-title">分配营位</div>
            <div class="field full">
              <div id="siteChoiceList">${choices.html}</div>
              <small id="availabilityHint">共 ${choices.available.length} 个营位可选，尺寸、水电和拖挂条件会显示在选项内。</small>
            </div>
          </div>
        </div>
        <div class="modal-foot">
          <span class="flex-end-left" id="reservationFooterHint">${choices.available.length ? "保存后营位状态将同步更新" : "当前日期已满，可转为候补"}</span>
          <button type="button" class="btn btn-ghost" data-close-modal>取消</button>
          <button type="submit" class="btn btn-primary" id="saveReservationBtn">${choices.available.length ? "确认预约" : "加入满位候补"}</button>
        </div>
      </form>
    `);

    $("#reservationDate").addEventListener("change", (event) => {
      const date = event.target.value || today;
      const nextChoices = renderSiteChoices(date);
      $("#siteChoiceList").innerHTML = nextChoices.html;
      $("#availabilityHint").textContent = nextChoices.available.length
        ? `共 ${nextChoices.available.length} 个营位可选，尺寸、水电和拖挂条件会显示在选项内。`
        : "该日期暂无可用营位。";
      $("#saveReservationBtn").textContent = nextChoices.available.length ? "确认预约" : "加入满位候补";
      $("#reservationFooterHint").textContent = nextChoices.available.length ? "保存后营位状态将同步更新" : "当前日期已满，可转为候补";
    });

    $("#reservationForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const date = data.get("date");
      const availableNow = availableSitesForDate(date);
      if (!availableNow.length) {
        openWaitlistModal({
          date,
          guest: data.get("guest"),
          phone: data.get("phone"),
          plate: data.get("plate"),
          vehicle: data.get("vehicle"),
          people: Number(data.get("people")),
          special: data.get("special"),
        });
        return;
      }
      const checkedSite = data.get("siteId");
      const siteId = availableNow.some((site) => site.id === checkedSite) ? checkedSite : availableNow[0].id;
      const reservation = {
        id: nextReservationId(),
        guest: String(data.get("guest")).trim(),
        phone: String(data.get("phone") || "").trim(),
        plate: String(data.get("plate")).trim(),
        vehicle: String(data.get("vehicle") || "未登记车型").trim(),
        vehicleType: data.get("vehicleType"),
        length: null,
        siteId,
        date,
        eta: data.get("eta"),
        people: Number(data.get("people")),
        status: "scheduled",
        special: String(data.get("special") || "无").trim() || "无",
        createdAt: new Date().toISOString(),
      };
      state.reservations.push(reservation);
      state.availabilityDate = date;
      saveState();
      closeModal();
      renderAll();
      navigate(currentPage === "arrivals" && date === $("#arrivalDate").value ? "arrivals" : "map");
      showToast(`${reservation.guest} 的 ${siteId} 营位预约已创建`);
    });
  }

  function nextReservationId() {
    state.arrivalSequence = Number(state.arrivalSequence || 9);
    const id = `QY-${pad(state.arrivalSequence)}`;
    state.arrivalSequence += 1;
    return id;
  }

  function openWaitlistModal(prefill = {}) {
    closeDrawer();
    const date = prefill.date || state.availabilityDate;
    const available = availableSitesForDate(date).length;
    openModal(`
      <div class="modal-head">
        <div><h2>满位候补</h2><p>为住客登记附近合作营地，并生成可直接发送的导航说明。</p></div>
        <button class="close-btn" data-close-modal aria-label="关闭">${icons.alert.replace("#i-alert", "#i-x")}</button>
      </div>
      <form id="waitlistForm">
        <div class="modal-body">
          <div class="full-notice">
            ${icons.alert}
            <span>${available ? `当前 ${formatDate(date)} 仍有 ${available} 个营位；你仍可为临时退订保留合作营地候补。` : `${formatDate(date)} 已满位，请选择附近合作营地并完成候补登记。`}</span>
          </div>
          <div class="form-grid three">
            <div class="field"><label>住客姓名 <em>*</em></label><input name="guest" required placeholder="住客姓名" value="${escapeHTML(prefill.guest || "")}"></div>
            <div class="field"><label>车牌号</label><input name="plate" placeholder="苏A·12345" value="${escapeHTML(prefill.plate || "")}"></div>
            <div class="field"><label>到店人数</label><select name="people"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option><option>6</option></select></div>
            <div class="field"><label>预计到达</label><input type="time" name="eta" value="16:00"></div>
            <div class="field"><label>车型 / 长度</label><input name="vehicle" placeholder="C 型房车 · 8m" value="${escapeHTML(prefill.vehicle || "")}"></div>
            <div class="field"><label>入营日期</label><input type="date" name="date" value="${date}"></div>
            <div class="field full"><label>住客需求</label><textarea name="special" placeholder="车辆长度、水电要求、随行宠物等">${escapeHTML(prefill.special || "")}</textarea></div>
          </div>
          <div class="section-title"><h3>推荐附近合作营地</h3><span>按距离与当前余位排序</span></div>
          <div class="partner-list">
            ${partners.map((partner, index) => `
              <label class="partner-card">
                <input type="radio" name="partnerId" value="${partner.id}" ${index === 0 ? "checked" : ""}>
                <div class="partner-main">
                  <strong>${partner.name}</strong>
                  <span>${partner.spaces} 个余位 · ${partner.power} · 限长 ${partner.limit}</span>
                </div>
                <span class="partner-distance">${partner.distance}<small> km</small></span>
              </label>
            `).join("")}
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-close-modal>取消</button>
          <button type="submit" class="btn btn-primary">${icons.route}标记候补</button>
        </div>
      </form>
    `);

    $("#waitlistForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const partner = partners.find((item) => item.id === data.get("partnerId")) || partners[0];
      const reservation = {
        id: nextReservationId(),
        guest: String(data.get("guest")).trim(),
        phone: String(prefill.phone || "").trim(),
        plate: String(data.get("plate") || "未登记").trim(),
        vehicle: String(data.get("vehicle") || "未登记车型").trim(),
        vehicleType: "待确认",
        length: null,
        siteId: null,
        partnerId: partner.id,
        partnerName: partner.name,
        date: data.get("date"),
        eta: data.get("eta"),
        people: Number(data.get("people")),
        status: "waitlisted",
        special: String(data.get("special") || "无").trim() || "无",
        createdAt: new Date().toISOString(),
      };
      state.reservations.push(reservation);
      saveState();
      renderAll();
      showWaitlistSuccess(reservation, partner);
    });
  }

  function waitlistNavigationText(reservation, partner) {
    return [
      `${partner.name} · 候补导航说明`,
      `住客：${reservation.guest}${reservation.plate && reservation.plate !== "未登记" ? `（${reservation.plate}）` : ""}`,
      `候补编号：${reservation.id}`,
      `入营日期：${formatDate(reservation.date)}，预计 ${reservation.eta} 到达`,
      `导航地址：${partner.address}`,
      `路线：${partner.route}`,
      `距离：约 ${partner.distance} km，预计车程 ${partner.minutes} 分钟`,
      `营地条件：${partner.power}，车辆限长 ${partner.limit}`,
      "",
      `到场后请说明由「${state.settings.campName}」转介，并报候补编号 ${reservation.id}。`,
    ].join("\n");
  }

  function showWaitlistSuccess(reservation, partner) {
    const navigationText = waitlistNavigationText(reservation, partner);
    $("#modalContent").innerHTML = `
      <div class="modal-head">
        <div><h2>候补已登记</h2><p>${escapeHTML(reservation.guest)} · ${escapeHTML(partner.name)} · ${reservation.id}</p></div>
        <button class="close-btn" data-close-modal aria-label="关闭">${icons.alert.replace("#i-alert", "#i-x")}</button>
      </div>
      <div class="modal-body">
        <div class="full-notice" style="color:#3e5f4b;border-color:#cad8ca;background:#f0f5ee">
          ${icons.check}
          <span>已为住客标记到 ${partner.name}。该记录保存在预约记录中，不会占用本营地营位。</span>
        </div>
        <div class="detail-grid">
          <div class="detail-cell"><span>合作营地</span><strong>${partner.name}</strong></div>
          <div class="detail-cell"><span>距离 / 车程</span><strong>${partner.distance} km · 约 ${partner.minutes} 分钟</strong></div>
          <div class="detail-cell"><span>候补编号</span><strong>${reservation.id}</strong></div>
          <div class="detail-cell"><span>营位条件</span><strong>${partner.power} · 限长 ${partner.limit}</strong></div>
        </div>
        <div class="section-title"><h3>导航说明</h3><span>可直接发送给住客</span></div>
        <div class="nav-copy-box" id="navCopyBox">${escapeHTML(navigationText)}</div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close-modal>稍后处理</button>
        <button class="btn btn-primary" id="copyNavigationBtn">${icons.copy}复制导航说明</button>
      </div>
    `;
    $("#copyNavigationBtn").addEventListener("click", () => copyText(navigationText, "候补导航说明已复制"));
    bindModalCloseButtons();
    showToast(`${reservation.guest} 已加入合作营地候补`);
  }

  function renderReservations() {
    const keyword = $("#reservationSearch").value.trim().toLowerCase();
    let rows = [...state.reservations].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.eta.localeCompare(b.eta);
    });
    if (keyword) {
      rows = rows.filter((reservation) =>
        [reservation.guest, reservation.plate, reservation.siteId, reservation.partnerName].join(" ").toLowerCase().includes(keyword)
      );
    }

    $("#reservationList").innerHTML = rows.length
      ? rows.map((reservation) => {
        const siteLabel = reservation.status === "waitlisted" ? reservation.partnerName : reservation.siteId;
        return `
          <div class="reservation-row" data-reservation-id="${reservation.id}" tabindex="0">
            <span class="reservation-id">${reservation.id}</span>
            <div class="guest-cell">
              <div class="guest-avatar">${initials(reservation.guest)}</div>
              <div class="guest-copy">
                <strong>${escapeHTML(reservation.guest)}</strong>
                <span class="plate-tag">${escapeHTML(reservation.plate)}</span>
              </div>
            </div>
            <span class="reservation-date">${formatDate(reservation.date)}<small>${relativeDateLabel(reservation.date)}</small></span>
            <span class="site-pill"><i></i>${escapeHTML(siteLabel || "-")}</span>
            <span class="reservation-vehicle"><strong>${escapeHTML(reservation.vehicleType)}</strong><br>${reservation.people} 人</span>
            <span class="reservation-date">${reservation.eta}<small>${arrivalStatusLabel(reservation.status)}</small></span>
            <svg style="width:14px;height:14px;color:#a5aba6"><use href="#i-chevron"></use></svg>
          </div>
        `;
      }).join("")
      : '<div class="empty-row">没有符合条件的预约记录</div>';

    $$(".reservation-row").forEach((row) => {
      row.addEventListener("click", () => openReservationDrawer(row.dataset.reservationId));
      row.addEventListener("keydown", (event) => {
        if (event.key === "Enter") openReservationDrawer(row.dataset.reservationId);
      });
    });
  }

  function openReservationDrawer(id) {
    const reservation = getReservation(id);
    if (!reservation) return;
    if (["scheduled", "arrived", "delayed"].includes(reservation.status) && reservation.date === $("#arrivalDate").value) {
      openArrivalDrawer(id);
      return;
    }
    const partner = reservation.partnerName ? ` · ${escapeHTML(reservation.partnerName)}` : "";
    $("#drawerContent").innerHTML = `
      <div class="drawer-head">
        <div>
          <p class="drawer-kicker">预约记录 · ${arrivalStatusLabel(reservation.status)}</p>
          <h2 class="drawer-title">${escapeHTML(reservation.guest)} 的预约</h2>
        </div>
        <button class="close-btn" data-close-drawer aria-label="关闭">${icons.alert.replace("#i-alert", "#i-x")}</button>
      </div>
      <div class="drawer-body">
        <div class="detail-hero">
          <div class="detail-avatar">${initials(reservation.guest)}</div>
          <div>
            <h3>${escapeHTML(reservation.guest)} · ${reservation.people} 人</h3>
            <p>${escapeHTML(reservation.vehicleType)} · ${escapeHTML(reservation.vehicle)}</p>
            <div class="detail-tags">
              <span class="tiny-tag">${escapeHTML(reservation.plate)}</span>
              <span class="tiny-tag">${reservation.status === "waitlisted" ? arrivalStatusLabel(reservation.status) : "预约已确认"}</span>
            </div>
          </div>
        </div>
        <div class="detail-grid">
          <div class="detail-cell"><span>入营日期</span><strong>${formatDate(reservation.date, { withWeekday: true })}</strong></div>
          <div class="detail-cell"><span>预计到达</span><strong class="large">${reservation.eta}</strong></div>
          <div class="detail-cell"><span>${reservation.status === "waitlisted" ? "合作营地" : "分配营位"}</span><strong>${escapeHTML(reservation.partnerName || reservation.siteId || "-")}${partner ? "" : ""}</strong></div>
          <div class="detail-cell"><span>联系电话</span><strong>${escapeHTML(reservation.phone || "未登记")}</strong></div>
        </div>
        <div class="detail-cell"><span>特殊需求</span><strong>${escapeHTML(reservation.special || "无")}</strong></div>
        <div class="section-title"><h3>预约信息</h3><span>${reservation.id}</span></div>
        <div class="full-notice">${icons.calendar}<span>该预约已计入 ${formatDate(reservation.date)} 的营位占用。如需修改，请联系住客后可重新安排。</span></div>
        <div class="drawer-actions">
          <button class="btn btn-ghost" data-close-drawer>关闭</button>
          <button class="btn btn-primary" id="showReservationSiteBtn">${reservation.status === "waitlisted" ? icons.route + "查看候补说明" : icons.grid + "查看营位"}</button>
        </div>
      </div>
    `;
    $("[data-close-drawer]")?.addEventListener("click", closeDrawer);
    $("#showReservationSiteBtn")?.addEventListener("click", () => {
      if (reservation.status === "waitlisted") {
        const selectedPartner = partners.find((item) => item.id === reservation.partnerId);
        if (selectedPartner) {
          closeDrawer();
          showWaitlistSuccess(reservation, selectedPartner);
        }
      } else {
        state.availabilityDate = reservation.date;
        closeDrawer();
        navigate("map");
        renderMap();
        setTimeout(() => openSiteDrawer(reservation.siteId), 100);
      }
    });
    openDrawer();
  }

  function renderOverview() {
    const todayRows = getArrivalsForDate(today);
    const available = availableSitesForDate(today).length;
    $("#overviewAvailable").textContent = available;
    $("#overviewArrivals").textContent = todayRows.length;

    const rhythm = [
      { label: "12时", value: todayRows.filter((item) => Number(item.eta.slice(0, 2)) < 13).length },
      { label: "14时", value: todayRows.filter((item) => Number(item.eta.slice(0, 2)) === 14).length },
      { label: "16时", value: todayRows.filter((item) => Number(item.eta.slice(0, 2)) >= 15 && Number(item.eta.slice(0, 2)) <= 16).length },
      { label: "18时", value: todayRows.filter((item) => Number(item.eta.slice(0, 2)) >= 17 && Number(item.eta.slice(0, 2)) <= 18).length },
      { label: "20时", value: todayRows.filter((item) => Number(item.eta.slice(0, 2)) >= 19).length },
    ];
    const max = Math.max(1, ...rhythm.map((item) => item.value));
    $("#rhythmChart").innerHTML = rhythm.map((item) => `
      <div class="rhythm-bar-wrap">
        <div class="rhythm-bar" style="height:${Math.max(8, (item.value / max) * 100)}%" title="${item.value} 组住客"></div>
        <label>${item.label}</label>
      </div>
    `).join("");
    $("#notesContent").innerHTML = state.notes.map((note) => `<div class="note-line"><i></i><span>${escapeHTML(note)}</span></div>`).join("");
  }

  function openNotesModal() {
    openModal(`
      <div class="modal-head">
        <div><h2>编辑主理人备忘</h2><p>每行一条，保存后会显示在运营概览中。</p></div>
        <button class="close-btn" data-close-modal aria-label="关闭">${icons.alert.replace("#i-alert", "#i-x")}</button>
      </div>
      <form id="notesForm">
        <div class="modal-body">
          <div class="field"><label>今日备忘</label><textarea name="notes" style="height:180px">${escapeHTML(state.notes.join("\n"))}</textarea></div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-close-modal>取消</button>
          <button class="btn btn-primary" type="submit">保存备忘</button>
        </div>
      </form>
    `);
    $("#notesForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      state.notes = String(data.get("notes")).split("\n").map((line) => line.trim()).filter(Boolean);
      saveState();
      closeModal();
      renderOverview();
      showToast("主理人备忘已保存");
    });
  }

  function openSettingsModal() {
    const settings = state.settings;
    openModal(`
      <div class="modal-head">
        <div><h2>营地接待设置</h2><p>这些信息会自动写入住客入场说明。</p></div>
        <button class="close-btn" data-close-modal aria-label="关闭">${icons.alert.replace("#i-alert", "#i-x")}</button>
      </div>
      <form id="settingsForm">
        <div class="modal-body">
          <div class="form-grid">
            <div class="field full"><label>营地名称</label><input name="campName" value="${escapeHTML(settings.campName)}"></div>
            <div class="field"><label>园内限速</label><input name="speedLimit" value="${escapeHTML(settings.speedLimit)}"></div>
            <div class="field"><label>夜间安静时间</label><input name="quietHours" value="${escapeHTML(settings.quietHours)}"></div>
            <div class="field full"><label>垃圾投放点</label><input name="trashPoint" value="${escapeHTML(settings.trashPoint)}"></div>
            <div class="field full"><label>灰水排放位置</label><input name="grayWater" value="${escapeHTML(settings.grayWater)}"></div>
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-close-modal>取消</button>
          <button class="btn btn-primary" type="submit">保存设置</button>
        </div>
      </form>
    `);
    $("#settingsForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      state.settings = Object.fromEntries(data.entries());
      saveState();
      closeModal();
      showToast("营地接待设置已更新");
    });
  }

  function renderAll() {
    renderMap();
    renderArrivals();
    renderReservations();
    renderOverview();
  }

  function navigate(page) {
    if (!["map", "arrivals", "overview", "reservations", "guests"].includes(page)) page = "map";
    currentPage = page;
    $$(".nav-item[data-page]").forEach((item) => item.classList.toggle("active", item.dataset.page === page));
    $$(".page").forEach((section) => section.classList.remove("active"));
    $(`#page-${page}`)?.classList.add("active");

    const meta = {
      map: ["营位图", `${weekdays[new Date().getDay()]} · ${formatDate(today)}`],
      arrivals: ["到店管理", `${formatDate($("#arrivalDate").value || today, { withWeekday: true })} · 今日接待`],
      reservations: ["预约记录", "全部住客与营位占用"],
      overview: ["运营概览", `${weekdays[new Date().getDay()]} · ${formatDate(today)}`],
      guests: ["住客档案", "回头客与特殊需求"],
    }[page];
    $("#pageTitle").textContent = meta[0];
    $("#pageEyebrow").textContent = meta[1];
  }

  function openDrawer() {
    $("#drawerBackdrop").classList.add("open");
    $("#drawer").classList.add("open");
    $("#drawer").setAttribute("aria-hidden", "false");
    $("#drawer").scrollTop = 0;
  }

  function closeDrawer() {
    $("#drawerBackdrop").classList.remove("open");
    $("#drawer").classList.remove("open");
    $("#drawer").setAttribute("aria-hidden", "true");
    currentArrivalId = null;
    currentSiteId = null;
  }

  function openModal(html, options = {}) {
    $("#modalContent").innerHTML = html;
    $("#modal").classList.toggle("modal-wide", Boolean(options.wide));
    $("#modalBackdrop").classList.add("open");
    $("#modalBackdrop").setAttribute("aria-hidden", "false");
    bindModalCloseButtons();
    setTimeout(() => $("#modalContent input, #modalContent select, #modalContent textarea")?.focus(), 120);
  }

  function bindModalCloseButtons() {
    $$("[data-close-modal]").forEach((button) => {
      button.onclick = closeModal;
    });
  }

  function closeModal() {
    $("#modalBackdrop").classList.remove("open");
    $("#modalBackdrop").setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (!$("#modalBackdrop").classList.contains("open")) $("#modalContent").innerHTML = "";
    }, 200);
  }

  function initializeDates() {
    state.availabilityDate ||= today;
    $("#availabilityDate").value = state.availabilityDate;
    $("#arrivalDate").value = today;
  }

  function bindStaticEvents() {
    $$(".nav-item[data-page]").forEach((button) => {
      button.addEventListener("click", () => navigate(button.dataset.page));
    });
    $$("[data-go]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.go)));

    $("#availabilityDate").addEventListener("change", (event) => {
      state.availabilityDate = event.target.value || today;
      renderMap();
    });
    $("#statusFilter").addEventListener("click", (event) => {
      const button = event.target.closest("button[data-filter]");
      if (!button) return;
      mapFilter = button.dataset.filter;
      $$("#statusFilter button").forEach((item) => item.classList.toggle("active", item === button));
      applyMapFilter();
    });
    $("#arrivalDate").addEventListener("change", renderArrivals);
    $("#arrivalSearch").addEventListener("input", renderArrivalRows);
    $("#arrivalTabs").addEventListener("click", (event) => {
      const button = event.target.closest("button[data-status]");
      if (!button) return;
      arrivalFilter = button.dataset.status;
      $$("#arrivalTabs button").forEach((item) => item.classList.toggle("active", item === button));
      renderArrivalRows();
    });
    $("#reservationSearch").addEventListener("input", renderReservations);

    $("#newReservationTopBtn").addEventListener("click", () => openReservationModal({ date: state.availabilityDate }));
    $("#waitlistTopBtn").addEventListener("click", () => openWaitlistModal({ date: state.availabilityDate }));
    $("#newReservationRecordsBtn").addEventListener("click", () => openReservationModal({ date: today }));
    $("#settingsBtn").addEventListener("click", openSettingsModal);
    $("#globalSearchBtn").addEventListener("click", () => {
      navigate("reservations");
      setTimeout(() => $("#reservationSearch").focus(), 50);
    });
    $(".notification-btn").addEventListener("click", () => {
      navigate("arrivals");
      showToast("今日有 5 位住客尚未到店");
    });
    $("#printArrivalsBtn").addEventListener("click", () => window.print());
    $("#editNotesBtn").addEventListener("click", openNotesModal);

    $("#drawerBackdrop").addEventListener("click", closeDrawer);
    $("#modalBackdrop").addEventListener("click", (event) => {
      if (event.target === $("#modalBackdrop")) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if ($("#modalBackdrop").classList.contains("open")) closeModal();
        else if ($("#drawer").classList.contains("open")) closeDrawer();
      }
    });
  }

  function init() {
    initializeDates();
    bindStaticEvents();
    renderAll();
    const hashPage = window.location.hash.replace(/^#\/?/, "");
    navigate(["map", "arrivals", "overview", "reservations", "guests"].includes(hashPage) ? hashPage : "map");
  }

  init();
})();
