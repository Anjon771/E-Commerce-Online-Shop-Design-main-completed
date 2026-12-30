// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // An eight blade iris opens, the ring turns, the photo gets sharp, and then it flashes
  const face = document.querySelector(".lens img");
  function scene(p) {
    const r = 6 + part(p, 0.05, 0.46) * 262, t = part(p, 0.05, 0.46) * 1.2, v = [...Array(8)].map((_, i) => [r * Math.cos(t + i * 0.7854), r * Math.sin(t + i * 0.7854)]);
    $("iris").setAttribute("d", `M-262 0a262 262 0 1 0 524 0a262 262 0 1 0-524 0Z M${v.map((q) => q.map((n) => n.toFixed(1)).join(" ")).join("L")}Z`);
    $("fins").setAttribute("d", r > 255 ? "" : v.map((q, i) => { const w = v[(i + 7) % 8], dx = q[0] - w[0], dy = q[1] - w[1], l = Math.hypot(dx, dy), b = (q[0] * dx + q[1] * dy) / l, k = -b + Math.sqrt(Math.max(0, b * b - r * r + 262 * 262)); return `M${q[0].toFixed(1)} ${q[1].toFixed(1)}L${(q[0] + (dx / l) * k).toFixed(1)} ${(q[1] + (dy / l) * k).toFixed(1)}`; }).join(""));
    $("ring").setAttribute("transform", `rotate(${-150 + part(p, 0.44, 0.76) * 210})`); face.style.filter = `blur(${(1 - part(p, 0.5, 0.76)) * 16}px)`; face.style.scale = 1.08 + part(p, 0.5, 0.76) * 0.12;
    $("pop").style.opacity = p > 0.8 ? Math.max(0, 1 - Math.abs(p - 0.84) / 0.04) : 0;
  }
  const AT = [0, 0.26, 0.52, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
