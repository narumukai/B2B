// இரண்டு வார்த்தைகளுக்கு இடையே எத்தனை எழுத்து வித்தியாசம்
function distance(a, b) {
  let prev = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    prev = cur;
  }
  return prev[b.length];
}

export function fuzzyMatch(query, text) {
  const t = text.toLowerCase();
  const words = t.split(/[^a-z0-9]+/).filter(Boolean);

  return query.toLowerCase().split(/\s+/).filter(Boolean).every(q => {
    if (t.includes(q)) return true;
    if (q.length < 4 || /\d/.test(q)) return false; // number-களில் தவறு அனுமதி இல்லை
    const allowed = q.length >= 7 ? 2 : 1;
    return words.some(w => distance(q, w) <= allowed);
  });
}