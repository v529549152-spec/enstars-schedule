(function () {
  const TYPE = {
    song: "箱活", tour: "巡演", megatour: "特别巡演", shuffle: "洗牌", special: "特别活动",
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
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "未收录";
    return new Intl.DateTimeFormat("zh-CN", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).format(d);
  }
  const style = document.createElement("style");
  style.textContent = [
    "article{cursor:pointer}",
    "#detail{position:fixed;inset:0;z-index:20;display:none;background:rgba(34,28,22,.45)}",
    "#detail.open{display:flex;justify-content:flex-end}",
    "#detail .sheet{height:100%;width:min(640px,100%);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#fffaf3;box-shadow:-12px 0 40px rgba(70,42,18,.18);padding:22px 20px 64px}",
    "#detail h3{font-family:'Yu Mincho','Songti SC',serif;font-size:22px;line-height:1.35;margin:8px 0 0}",
    "#detail .cn{color:#1d6b5e;margin:4px 0 0;font-weight:650}",
    "#detail .close{border:0;background:#221c16;color:#fffaf3;border-radius:999px;padding:6px 12px;cursor:pointer}",
    "#detail .banner{border-radius:14px;overflow:hidden;background:#efe4d4;min-height:120px}",
    "#detail .banner img{width:100%;display:block}",
    "#detail section{margin-top:16px}",
    "#detail h4{margin:0 0 8px;font-size:13px;letter-spacing:.12em;color:#a67c3d}",
    "#detail .cardgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
    "#detail .mini{border:1px solid #e3d8c8;border-radius:12px;padding:8px;background:#fff}",
    "#detail .faces{display:grid;grid-template-columns:1fr 1fr;gap:6px}",
    "#detail .faces figure{margin:0}",
    "#detail .faces img{width:100%;aspect-ratio:4/5;object-fit:contain;background:#f6f0e6;border-radius:8px;display:block;cursor:zoom-in}",
    "#detail .banner img{cursor:zoom-in},#detail .kvshot{width:100%;max-height:540px;object-fit:contain;background:#f6f0e6;border-radius:12px;display:block;cursor:zoom-in}",
    "#detail .faces figcaption{font-size:11px;color:#6f6458;text-align:center;margin-top:3px}",
    "#detail .star{color:#9c2f2a;font-size:12px;letter-spacing:.08em}",
    "#detail .note{color:#6f6458;font-size:13px;line-height:1.65}",
    "#detail ul{margin:0;padding-left:18px;color:#221c16;line-height:1.6}",
    "#zoom{position:fixed;inset:0;z-index:40;display:none;background:rgba(10,8,6,.88);align-items:center;justify-content:center;padding:18px}",
    "#zoom.open{display:flex}",
    "#zoom img{max-width:min(960px,100%);max-height:100%;object-fit:contain;border-radius:8px;background:#111}",
    "#zoom .tip{position:absolute;bottom:14px;left:0;right:0;text-align:center;color:#fff;font-size:13px}",
    "@media (max-width:720px){#detail .sheet{width:100%;padding:14px 12px 72px}#detail .cardgrid{grid-template-columns:1fr}#detail h3{font-size:20px}}"
  ].join("");
  document.head.appendChild(style);
  const root = document.createElement("div");
  root.id = "detail";
  root.innerHTML = '<div class="sheet" id="detail-sheet"></div>';
  document.body.appendChild(root);
  const zoom = document.createElement("div");
  zoom.id = "zoom";
  zoom.innerHTML = '<img alt=""><div class="tip">点击空白处关闭</div>';
  document.body.appendChild(zoom);
  function showZoom(src) {
    if (!src) return;
    zoom.querySelector("img").src = src;
    zoom.classList.add("open");
  }
  function hideZoom() {
    zoom.classList.remove("open");
    zoom.querySelector("img").removeAttribute("src");
  }
  zoom.addEventListener("click", hideZoom);
  function findItem(id) {
    return (window.SCHEDULE || []).find(x => x.id === id);
  }
  function open(id) {
    const item = findItem(id);
    if (!item) return;
    const extra = (window.DETAILS && window.DETAILS[id]) || {};
    const cast = (item.chars || []).map(cid => CHAR[cid] && CHAR[cid].name).filter(Boolean);
    const cards = extra.cards || [];
    const outfits = extra.outfits || [];
    const mv = extra.mv || [];
    const song = item.song || (mv[0] || "");
    const lead = cards.slice().sort((a, b) => (b.rarity || 0) - (a.rarity || 0))[0];
    const bannerSrc = item.banner || "";
    const banner = bannerSrc
      ? '<div class="banner"><img alt="" src="' + esc(bannerSrc) + '" data-full="' + esc(lead && lead.img && !item.banner ? lead.img : bannerSrc) + '" referrerpolicy="no-referrer"></div>'
      : '<div class="banner" style="display:flex;align-items:flex-end;padding:14px;color:#6f6458">banner 稍后补充</div>';
    function face(src, full, label) {
      if (!src && !full) return "";
      const thumb = src || full;
      const big = full || src;
      return '<figure><img alt="' + esc(label) + '" src="' + esc(thumb) + '" data-full="' + esc(big) + '" loading="lazy" referrerpolicy="no-referrer" onerror="if(!this.dataset.step){this.dataset.step=1;if(this.dataset.full){this.src=this.dataset.full;return}}this.remove()"><figcaption>' + esc(label) + ' · 点击看大图</figcaption></figure>';
    }
    const cardHtml = cards.length
      ? '<div class="cardgrid">' + cards.map(c =>
          '<div class="mini"><div class="faces">' + face(c.thumb, c.img, "开花前") + face(c.bloomThumb, c.bloom, "开花后") + '</div><div class="star">' + "★".repeat(c.rarity || 0) + '</div><strong>' + esc(c.title || "未命名卡面") + '</strong><div class="note">' + esc(c.who || "") + '</div></div>'
        ).join("") + '</div><p class="note">卡面来自偶像梦幻祭2的卡片编号。个别早期卡若图床没有文件，会只留下卡名。</p>'
      : '<p class="note">这期的角色卡资料还没对上。有数据后会补卡面、故事和衣服。</p>';
    const outfitHtml = outfits.length
      ? '<ul>' + outfits.map(n => '<li>' + esc(n) + ' <span class="note">3D / Live2D 建模名</span></li>').join("") + '</ul>'
      : '<p class="note">衣服建模尚未收录。</p>';
    const mvHtml = (song || mv.length)
      ? '<ul>' + (song ? '<li>活动曲 / SPP：' + esc(song) + '</li>' : '') + mv.filter(n => n !== song).map(n => '<li>' + esc(n) + '</li>').join("") + '</ul><p class="note">MV 影像文件尚未收录，这里先记下曲名。</p>'
      : '<p class="note">MV 尚未收录。</p>';
    const story = (extra.storyTitle || extra.story)
      ? (extra.storyTitle ? '<p><strong>' + esc(extra.storyTitle) + '</strong></p>' : '') + (extra.story ? '<p class="note">' + esc(extra.story) + '</p>' : '') + '<p class="note">这里是资料里的官方故事标题和简介，不是逐章正文。</p>'
      : '<p class="note">故事正文尚未收录。</p>';
        const kvSrc = item.kv || "";
    const kvHtml = kvSrc ? '<section><h4>\u5b98\u65b9\u4e3b\u89c6\u89c9</h4><img class="kvshot" alt="" src="' + esc(kvSrc) + '" data-full="' + esc(kvSrc) + '" referrerpolicy="no-referrer"></section>' : '';
    document.getElementById("detail-sheet").innerHTML =
      '<button class="close" type="button" id="detail-close">关闭</button>' +
      banner +
      '<p class="note">' + esc(TYPE[item.subtype] || item.subtype || "") + '</p>' +
      '<h3>' + esc(item.name) + '</h3>' +
      (item.cnName ? '<p class="cn">' + esc(item.cnName) + '</p>' : '<p class="note">国服译名尚未收录</p>') +
      '<section><h4>时间</h4><p class="note">日服 JST<br>' + esc(fmt(item.jpStart, "Asia/Tokyo")) + ' 至 ' + esc(fmt(item.jpEnd, "Asia/Tokyo")) + '</p><p class="note">国服 CST<br>' + esc(fmt(item.cnStart, "Asia/Shanghai")) + ' 至 ' + esc(fmt(item.cnEnd, "Asia/Shanghai")) + '</p></section>' +
      '<section><h4>登场偶像</h4>' + (cast.length ? '<p>' + esc(cast.join(" · ")) + '</p>' : '<p class="note">尚未标注角色。</p>') + '</section>' +
      '<section><h4>角色卡</h4>' + kvHtml + cardHtml + '</section>' +
      '<section><h4>故事</h4>' + story + '</section>' +
      '<section><h4>衣服建模</h4>' + outfitHtml + '</section>' +
      '<section><h4>MV</h4>' + mvHtml + '</section>';
    root.classList.add("open");
    document.body.classList.add("detail-open");
    document.getElementById("detail-sheet").querySelectorAll("img[data-full]").forEach(img => {
      img.addEventListener("click", ev => {
        ev.stopPropagation();
        showZoom(img.getAttribute("data-full") || img.src);
      });
    });
    document.getElementById("detail-close").onclick = close;
  }
  function close() {
    hideZoom();
    root.classList.remove("open");
    document.body.classList.remove("detail-open");
  }
  root.addEventListener("click", ev => { if (ev.target === root) close(); });
  document.addEventListener("click", ev => {
    const article = ev.target.closest("article[data-id]");
    if (!article || root.contains(article)) return;
    open(article.getAttribute("data-id"));
  });
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Escape") return;
    if (zoom.classList.contains("open")) hideZoom();
    else close();
  });
})();
