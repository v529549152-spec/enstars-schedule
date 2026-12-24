(function () {
  const TYPE = {
    song: "箱活", tour: "巡演", megatour: "特别巡演", shuffle: "洗牌", festival: "纪念音乐节", fusion: "FUSION LIVE", campaign: "主题活动", special: "大型企划",
    spotlight: "特别通告", merge: "合并活动", personal: "个人卡池",
    bonus: "加成卡池", anniv: "纪念卡池", original: "原创卡池", other: "其他卡池", cnonly: "国服限定"
  };
  const CHAR = {};
  (window.CHARACTERS || []).forEach(c => { CHAR[c.id] = c; });
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function fmt(iso, tz) {
    if (!iso) return "未收录";
    if (iso.length === 10) return iso.replaceAll("-", "/");
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "未收录";
    return new Intl.DateTimeFormat("zh-CN", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).format(d);
  }
  const lookup = new Map(window.SCHEDULE.map(item => [item.id, item]));
  for (const item of window.SCHEDULE) {
    for (const id of item.legacyIds || []) lookup.set(id,item);
  }
  const root = document.createElement("dialog");
  root.id = "detail";
  root.setAttribute("aria-labelledby", "detail-title");
  root.innerHTML = '<div class="sheet" id="detail-sheet"></div>';
  const sheet = root.firstElementChild;
  const zoom = document.createElement("dialog");
  zoom.id = "zoom";
  zoom.innerHTML = '<button type="button" aria-label="关闭大图">×</button><img alt=""><p></p>';
  document.body.append(root, zoom);
  const style = document.createElement("style");
  style.textContent = `
    article[data-id]{cursor:pointer}
    article[data-id]:focus-visible{outline:3px solid var(--cn)}
    #detail,#zoom{border:0;padding:0;color:var(--ink);max-width:100vw;max-height:100dvh}
    #detail::backdrop,#zoom::backdrop{background:rgba(34,28,22,.48)}
    #detail{margin:0 0 0 auto;width:min(680px,100%);height:100%;background:#fffaf3;box-shadow:-12px 0 40px #462a1226;overflow:hidden}
    #detail .sheet{height:100%;overflow:auto;overscroll-behavior:contain;padding:0 20px 48px}
    #detail .toolbar{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:12px 0;background:#fffaf3;color:#916327;font-size:13px}
    #detail button,#zoom button{cursor:pointer;font:inherit;border:0;border-radius:22px}
    #detail .close,#zoom button{background:#221c16;color:white;padding:8px 16px}
    #detail h3{font-family:'Yu Mincho','Songti SC',serif;font-size:22px;line-height:1.4;margin:6px 0;overflow-wrap:anywhere}
    #detail p{margin:5px 0;line-height:1.65;overflow-wrap:anywhere}
    #detail .translation{font-weight:650;color:var(--cn)}
    #detail section{margin:18px 0}
    #detail h4{margin:0 0 8px;font-size:14px;letter-spacing:.1em;color:#94632b}
    #detail .note,#detail summary,#detail li{color:#675b50;font-size:13px;line-height:1.7}
    #detail .story{padding:12px 15px;border-radius:12px;background:#f4ede2;font-size:15px}
    #detail summary{cursor:pointer;color:var(--cn);font-weight:600;padding:5px 0}
    #detail ol{padding-left:26px}
    #detail a{color:var(--cn);font-size:13px;text-underline-offset:3px}
    #detail .related{max-width:100%;background:#ece5d7;color:#65451e;font-weight:600;padding:8px 14px;margin:5px 0 10px;text-align:left}
    #detail .notice-image{width:100%;max-height:460px;overflow:hidden;display:block;background:#f4ede2;cursor:zoom-in;padding:0;border-radius:12px}
    #detail .notice-image img{width:100%;display:block}
    #zoom.long{overflow:auto}
    #zoom.long img{max-height:none;width:min(95vw,950px)}
    #zoom.long button{position:sticky;top:0}
    #detail .cardgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    #detail .mini{border:1px solid #e3d8c8;border-radius:14px;padding:10px;background:white;min-width:0}
    #detail .star{color:#a15125;font-size:12px;white-space:nowrap}
    #detail .faces{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:9px}
    #detail .wide{grid-column:1/-1}
    #detail figure{margin:0;min-width:0}
    #detail .faces button{width:100%;display:block;padding:0;border-radius:8px;background:#f2ebe0;overflow:hidden;cursor:zoom-in}
    #detail .faces img{width:100%;aspect-ratio:4/5;object-fit:contain;display:block}
    #detail .wide img{aspect-ratio:1136/640}
    .poster-frame{display:block;overflow:hidden;position:relative;aspect-ratio:344/430}
    #detail .poster-frame img,#zoom .poster-frame img{position:absolute;width:244.18605%;height:auto;max-width:none;max-height:none;aspect-ratio:auto;margin:0}
    #zoom .poster-frame{width:min(90vw,62dvh,516px);margin:auto;border-radius:10px}
    #detail figcaption{font-size:12px;text-align:center;color:#736456;margin-top:4px}
    #detail .extra-img{max-width:100%;max-height:470px;display:block;margin:auto;cursor:zoom-in;border-radius:12px}
    #zoom{background:transparent;overflow:hidden;color:white;max-width:96vw;max-height:96dvh;text-align:center}
    #zoom::backdrop{background:#0e0c0bea}
    #zoom img{display:block;max-height:80dvh;max-width:95vw;object-fit:contain;margin:auto}
    #zoom button{display:block;margin:0 0 6px auto;font-size:22px}
    #zoom p{font-size:13px;margin:8px 0}
    @media(max-width:600px){#detail .sheet{padding:0 12px 40px}#detail h3{font-size:20px}#detail .cardgrid{grid-template-columns:minmax(0,1fr)}}
  `;
  document.head.appendChild(style);
  function face(c, after, priority) {
    const main = after ? c.bloom : c.img;
    const local = after ? c.bloomThumb : c.thumb;
    const src = local || main;
    const label = after ? "开花后" : "开花前";
    const alt = esc(c.who + " · " + c.title + " · " + label);
    if (c.posterY) {
      // Each official sheet places the two portraits side by side in 344 × 430 frames.
      const left = after ? 446 : 55;
      return `<figure><button type="button" data-zoom aria-label="放大 ${alt}"><span class="poster-frame"><img
        src="${esc(src)}" alt="${alt}" style="left:${-left / 344 * 100}%;top:${-c.posterY / 430 * 100}%"></span></button><figcaption>${label}</figcaption></figure>`;
    }
    const backup = Number.isInteger(c.id)
      ? "https://assets.enstars.link/assets/card_full1_" + c.id + (after ? "_evolution" : "_normal") + ".png" : "";
    return `<figure><button type="button" data-zoom aria-label="放大 ${alt}"><img
      alt="${alt}" src="${esc(src)}" loading="${priority ? "eager" : "lazy"}" referrerpolicy="no-referrer"
      data-remotes="${esc([local && main, backup].filter(Boolean).join(" "))}"></button><figcaption>${label}</figcaption></figure>`;
  }
  sheet.addEventListener("error", ev => {
    const im = ev.target;
    if (im.tagName !== "IMG") return;
    const fallbacks = (im.dataset.remotes || "").split(" ").filter(Boolean);
    if (fallbacks.length) {
      im.dataset.remotes = fallbacks.slice(1).join(" ");
      im.src = fallbacks[0];
    } else if (im.closest("button")) {
      const retry = im.closest("button");
      retry.textContent = "图片加载失败，点击重试";
      retry.style.padding = "15px 8px";
      retry.onclick = () => { retry.onclick = null; retry.style.padding = ""; retry.replaceChildren(im); im.src = im.src; };
    }
  }, true);
  function show(item) {
    const info = window.DETAILS?.[item.id];
    if (!info?.cards?.length && !info?.activityImage) {
      sheet.innerHTML = '<button class="close" type="button">关闭</button><h3 id="detail-title">' + esc(item.name) + '</h3><p>详情数据加载失败，请重新载入。</p><button type="button" id="retry">重新载入</button>';
      sheet.querySelector("#retry").onclick = () => location.reload();
    } else {
      const cards = info.cards;
      const pool = lookup.get(item.shuffleScout);
      const companion = lookup.get(item.shuffleEvent || item.otherPart);
      const scouts = window.DETAILS?.[pool?.id]?.cards || [];
      const total = cards.length + scouts.length;
      const people = [...new Set(total ? [...cards,...scouts].map(c => c.who) : (item.chars || []).map(id => CHAR[id]?.name).filter(Boolean))];
      const jump = (x, label) => '<button type="button" class="related" data-related="' + esc(x.id) + '">' + esc(label + " · " + (x.cnName || x.name)) + ' →</button>';
      const title = info.storyTitle;
      const search = "https://search.bilibili.com/all?keyword=" + encodeURIComponent("偶像梦幻祭2 " + (item.cnName || title || item.name) + " 剧情");
      const episodes = info.episodes || [];
      const story = `<section class="story"><h4>${esc(info.storyLabel || "故事")}</h4>
        ${title ? "<strong>" + esc(title) + "</strong>" : ""}
        ${info.story ? "<p>" + esc(info.story) + "</p>" : ""}
        ${episodes.length ? '<details><summary>章节目录 · ' + episodes.length + ' 话</summary><ol>' + episodes.map(t => "<li>" + esc(t) + "</li>").join("") + "</ol></details>" : ""}
        ${!title && !info.story && !episodes.length ? '<p class="note">暂无可核实的关联剧情。</p>' : ""}
        ${info.source ? '<a href="' + esc(info.source) + '" target="_blank" rel="noopener noreferrer">' + esc(info.sourceLabel || "国服公告") + ' ↗</a>　' : ""}
        ${info.related ? '<a href="' + esc(info.related[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(info.related[0]) + ' ↗</a>　' : ""}
        <a href="${esc(search)}" target="_blank" rel="noopener noreferrer">在哔哩哔哩搜索相关剧情 ↗</a></section>`;
      const gallery = list => list.map((c, i) => `<div class="mini${c.id >= 90000 && !c.posterY ? " wide" : ""}">
        <strong>${esc(c.who)}</strong> <span class="star">${"★".repeat(c.rarity)}</span>
        <p class="note">${esc(c.title)}${c.jpTitle ? " · " + esc(c.jpTitle) : ""}</p><div class="faces">${face(c,false,i < 6)}${face(c,true,i < 6)}</div>
        ${c.page ? '<a href="https://gamerch.com/ensemble-star-music/' + esc(c.page) + '" target="_blank" rel="noopener noreferrer">卡片资料 ↗</a>' : ""}
        </div>`).join("");
      const time = (label,start,end,tz) => start ? '<p class="note">' + label + '　' + esc(fmt(start,tz)) + (end ? " 至 " + esc(fmt(end,tz)) : " 上线") + '</p>' : "";
      const songs = [...new Set([item.song,...(info.mv || [])].filter(Boolean))];
      sheet.innerHTML = `<div class="toolbar"><span>${esc(item.anniversary ? item.anniversary + "限定卡池" : item.filterLabel || TYPE[item.subtype] || item.subtype)}${item.cnTheme ? " · " + esc(item.cnTheme) : ""}${total ? " · " + total + " 张角色卡" : ""}</span><button class="close" type="button" id="detail-close">关闭</button></div>
        <h3 id="detail-title">${esc(item.name)}</h3>
        ${item.cnName && item.cnName !== item.name ? '<p class="translation">' + esc(item.cnName) + "</p>" : ""}
        ${companion ? jump(companion,item.shuffleEvent ? "查看洗牌活动" : "查看另一篇") : ""}
        ${people.length ? '<section><h4>登场偶像' + (item.shuffleUnit ? ' · ' + esc(item.shuffleUnit) : '') + '</h4><p>' + esc(people.join(" · ")) + '</p></section>' : ""}
        ${story}
        ${cards.length ? '<section><h4>' + (pool ? '活动奖励' : item.shuffleEvent ? '洗牌招募' : '角色卡') + ' · 点击放大</h4><div class="cardgrid">' + gallery(cards) + '</div></section>' : ""}
        ${info.activityImage ? '<section><h4>活动公告图 · 点击查看长图</h4><button type="button" data-zoom class="notice-image"><img src="' + esc(info.activityImage) + '" alt="' + esc(item.name) + '"></button></section>' : ""}
        <section><h4>${pool ? "活动时间" : "时间"}</h4>${item.jpDate ? '<p class="note">日服 JST　' + esc(item.jpDate) + ' 上线</p>' : time("日服 JST",item.jpStart,item.jpEnd,"Asia/Tokyo")}${item.cnSource === "pending" ? '<p class="note">国服 CST　待公告</p>' : item.cnSource === "release" ? '<p class="note">国服 CST　' + esc(item.cnStart) + ' 上线，结束时间待核实</p>' : time(item.cnSource === "predicted" ? "国服预测 CST" : "国服 CST",item.cnStart,item.cnEnd,"Asia/Shanghai")}</section>
        ${item.personalPeriod ? '<p class="note">首次登录后开始计时，每轮可研修20天。</p>' : ""}
        ${pool ? '<section><h4>配套招募 · 招募获取</h4>' + jump(pool,"查看卡池") + time("日服 JST",pool.jpStart,pool.jpEnd,"Asia/Tokyo") + time("国服 CST",pool.cnStart,pool.cnEnd,"Asia/Shanghai") + '<div class="cardgrid">' + gallery(scouts) + '</div></section>' : ""}
        ${info.outfits?.length ? '<section><h4>服装</h4><p>' + esc(info.outfits.join(" · ")) + '</p></section>' : ""}
        ${songs.length ? '<section><h4>活动曲 / SPP</h4><p>' + esc(songs.join(" · ")) + '</p></section>' : ""}
        ${[item.banner,item.kv].filter(Boolean).map(src => '<section><img class="extra-img" loading="lazy" data-zoom src="' + esc(src) + '" alt="' + esc(item.name) + '"></section>').join("")}`;
    }
    document.body.classList.add("detail-open");
    if (!root.open) root.showModal();
    sheet.scrollTop = 0;
  }
  root.addEventListener("close", () => {
    if (root.open) return;
    document.body.classList.remove("detail-open");
    sheet.replaceChildren();
  });
  root.addEventListener("click", ev => {
    if (ev.target === root || ev.target.closest(".close")) return root.close();
    const related = ev.target.closest("[data-related]");
    if (related && lookup.has(related.dataset.related)) return show(lookup.get(related.dataset.related));
    const im = ev.target.closest("img[data-zoom]");
    const image = im || ev.target.closest("button[data-zoom]")?.querySelector("img");
    if (!image?.naturalWidth) return;
    const crop = image.closest(".poster-frame");
    const big = crop ? crop.cloneNode(true) : new Image();
    if (!crop) {
      big.src = image.currentSrc || image.src;
      big.alt = image.alt;
    }
    zoom.children[1].replaceWith(big);
    zoom.querySelector("p").textContent = image.alt;
    zoom.classList.toggle("long", !!image.closest(".notice-image"));
    zoom.showModal();
    zoom.scrollTop = 0;
  });
  zoom.addEventListener("click", () => zoom.close());
  document.addEventListener("click", ev => {
    const article = ev.target.closest("article[data-id]");
    if (article && lookup.has(article.dataset.id)) show(lookup.get(article.dataset.id));
  });
  document.addEventListener("keydown", ev => {
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches("article[data-id]")) {
      ev.preventDefault();
      ev.target.click();
    }
  });
  document.addEventListener("DOMContentLoaded", () => {
    const entry = new URLSearchParams(location.search).get("entry");
    if (lookup.has(entry)) show(lookup.get(entry));
  });
})();
