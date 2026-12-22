const sky = document.querySelector(".sky");
const [near, fast] = document.querySelectorAll(".sort button");
const bands = [...sky.children];
const wind = (band) => Number(band.style.getPropertyValue("--wind"));
const slowest = (a, b) => wind(a) - wind(b);

const show = (byWind) => {
  const order = byWind ? bands.toSorted(slowest) : bands;
  // By wind, a band is as tall as its wind is fast. Mars keeps enough room to be read.
  const share = order.map((band) => (byWind ? Math.max(wind(band), 330) : 1));
  const all = share.reduce((sum, one) => sum + one);
  let top = 0;
  order.forEach((band, i) => {
    band.style.top = `${(top / all) * 100}%`;
    band.style.height = `${(share[i] / all) * 100}%`;
    top += share[i];
  });
  sky.classList.toggle("by-wind", byWind);
  near.setAttribute("aria-pressed", !byWind);
  fast.setAttribute("aria-pressed", byWind);
};

near.onclick = () => show(false);
fast.onclick = () => show(true);
show(false);
sky.classList.add("ready");
