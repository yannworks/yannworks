// dots.mjs: my days on github, as the dots of the globe on yannworks.github.io. Run every night by .github/workflows/dots.yml.
import { writeFileSync } from 'node:fs'
const query = '{user(login:"yannworks"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}'
const answer = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}` }, body: JSON.stringify({ query }) })
const { totalContributions: total, weeks: all } = (await answer.json()).data.user.contributionsCollection.contributionCalendar
const first = all.findIndex((w) => w.contributionDays.some((d) => d.contributionCount)), weeks = all.slice(Math.max(0, Math.min(first, all.length - 16)))
const days = weeks.flatMap((w) => w.contributionDays), best = days.reduce((a, b) => (b.contributionCount > a.contributionCount ? b : a))
const W = 1120, H = 300, left = 70, top = 62, dx = (W - 2 * left) / (weeks.length - 1), dy = 30
let dots = '', eyes = ''
weeks.forEach((week, x) => week.contributionDays.forEach((day) => {
  const y = new Date(day.date).getUTCDay(), n = day.contributionCount, cx = left + x * dx, cy = top + y * dy, delay = (x * 45 + y * 18) / 1000
  const r = day === best ? 21 : n ? Math.min(13, 5 + Math.sqrt(n) * 1.5) : 2.6
  dots += `<circle class="${day === best ? 'best' : n ? 'on' : 'off'}" cx="${cx.toFixed(1)}" cy="${cy}" r="${r.toFixed(1)}" style="animation-delay:${delay.toFixed(2)}s"/>`
  if (day === best) eyes = `<g transform="translate(${(cx - 15).toFixed(1)} ${cy - 5}) scale(.5)"><path fill="#fff" d="M3 0h25a12.5 14 0 0 1-25 0ZM32 0h25a12.5 14 0 0 1-25 0Z"/><path fill="#21201c" d="M10 0h11v2a5.5 6 0 0 1-11 0ZM39 0h11v2a5.5 6 0 0 1-11 0Z"/></g>`
}))
const text = `${total} contributions. the big one is ${new Date(best.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).toLowerCase()}, ${best.contributionCount} in one day`
writeFileSync('pictures/dots.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${text}"><style>text{font:500 17px -apple-system,"Segoe UI",sans-serif;fill:#77736a}.off{fill:#21201c;opacity:.16}.on{fill:#4155f8}.best{fill:#ff5638}circle{transform-box:fill-box;transform-origin:center;animation:in .45s cubic-bezier(.2,1.4,.4,1) both}@keyframes in{from{transform:scale(0)}}@media(prefers-color-scheme:dark){text{fill:#9198a1}.off{fill:#fff;opacity:.2}.on{fill:#6d7dff}}@media(prefers-reduced-motion:reduce){circle{animation:none}}</style>${dots}${eyes}<text x="${left - 6}" y="${H - 14}">${text}</text></svg>\n`)
console.log(text)
