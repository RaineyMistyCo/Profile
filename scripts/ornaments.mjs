// Line art for the map legend, navigation and compass.
const paths = {
 identity:'M5 22h14M7 22V10H6L12 2l6 8h-1v12M6 10h12M10 22v-4h4v4M12 2V0M5 16h14 M14 13a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 academia:'M2 9h20L12 3 2 9Zm2 2h16M5 11v8m4.5-8v8m5-8v8m4.5-8v8M3 19h18M1 22h22M11 6.5h2',
 atlas:'M20 11a8 8 0 1 0-16 0 8 8 0 1 0 16 0M4 11h16M12 3q-7 8 0 16 7-8 0-16M2 8a10.5 10.5 0 0 0 20 6M12 21v2M8 23h8',
 press:'M3 22 18 6M6 19Q4 6 22 2q-1 6-4 8l-4 1 3 1q-4 6-11 7Z',
 taste:'M12 22V11M12 15Q1 15 2 6q8 0 10 9ZM12 13Q11 3 22 2q0 11-10 11ZM12 20q1-6 9-5-1 7-9 5ZM12 20q-6 2-9-4 6-1 9 4Z',
 gaming:'M3 2l4 1 12 13-3 3L4 6ZM14 21l7-7m-3 4 4 4M14 8l4-5 4-1-1 4-5 5m-6 4-4 4-3-3 4-4m-6 2 8 8m-5-4-3 4',
 universe:'M12 1q1 10 9 11-8 1-9 11Q11 13 3 12 11 11 12 1ZM19 2v6m-3-3h6M4 16v5m-2.5-2.5h5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 arrow:'M3 12h18m-6-6 6 6-6 6', diagonal:'M5 19 19 5M6 5h13v13',
 plus:'M5 12h14M12 5v14', minus:'M5 12h14',
 center:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 close:'M5 5l14 14M5 19 19 5', search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 pause:'M8 5v14m8-14v14', play:'M7 4v16l13-8Z',
 sound:'M2 10v4M7 6v12M12 2v20M17 8v8M22 10v4',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 moon:'M19 16A9 9 0 0 1 8 3a9.5 9.5 0 1 0 11 13Zm-2-14v8m-4-4h8',
 layers:'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 menu:'M2 5h20M2 12h20M2 19h20'
}
export const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" class="icon ${key}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]}"/></svg>`
export const rose = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100" class="rose" aria-hidden="true" fill="none" stroke="#906637" stroke-width="1.35">
<circle r="33"/><circle r="38" stroke-dasharray="1 4.97" stroke-width="4"/><circle r="41"/>
${Array.from({length:8},(_,i)=>`<g transform="rotate(${45*(i+1)}) scale(${i%2?1:.72})"><path d="M0 -49 8 -8 0 0 -8 -8Z" fill="#fcf5df"/><path fill="#23504b" d="M0 -49 0 0 -8 -8Z"/></g>`).join('')}
<circle r="7" fill="#f9f2df"/><circle r="3" fill="#8f5f29"/></svg>`
