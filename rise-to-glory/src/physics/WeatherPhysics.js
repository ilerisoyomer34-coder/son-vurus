// Hava koşullarının zemine ve topa etkisi
export function makeEnv(weather) {
  const wet = weather.islak;
  return { wet, wind: weather.ruzgar, mu: wet ? .24 : .5, roll: wet ? .75 : 1.15, bounce: g => wet ? Math.min(.5, Math.max(.36, .5 - g * .012)) : Math.min(.66, Math.max(.46, .66 - g * .014)) };
}
