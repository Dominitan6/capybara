const art = {
  settings:
    '<path d="M9 4 10 2h4l1 2 2 1 3 .2 2 4-2 2v2l2 2-2 4-3 .2-2 1-1 2h-4l-1-2-2-1-3-.2-2-4 2-2v-2L2 9l2-4 3-.2Z"/><circle cx="12" cy="12" r="3.3" fill="#fff6d8"/>',
  back: '<path d="m15 5-7 7 7 7" fill="none" stroke-width="3"/>',
  next: '<path d="m9 5 7 7-7 7" fill="none" stroke-width="3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18" stroke-width="3"/>',
  pause: '<path d="M8 6v12M16 6v12" stroke-width="4.5"/>',
  play: '<path d="M6 5Q6 1 10 4L21 11Q22 12 21 13L10 20Q6 23 6 19Z"/>',
  hint: '<path fill="#ffd264" d="M9 17c0-3-5-4-5-9a8 8 0 0 1 16 0c0 5-5 6-5 9z"/><path d="M9 20h6m-5 3h4M8 8q0-3 3-3"/>',
  heart: '<path d="M12 21Q0 12 2 7Q5 0 12 6Q19 0 22 7Q24 12 12 21Z"/>',
  clock:
    '<circle cx="12" cy="13" r="9" fill="#fff9e9"/><path d="M12 8v5l3 2M9 2h6"/>',
  star: '<path fill="#ffce48" stroke="#ce792d" d="M10 3Q12-1 14 3L16 7L21 8Q24 9 21 12L18 15L19 20Q19 23 16 21L12 19L7 21Q4 22 5 19L6 15L2 11Q0 8 4 8L8 7Z"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none"/><path d="M12 14v3" stroke="#fff4d9"/>',
  calendar:
    '<g transform="rotate(-8 12 12)"><rect x="2" y="4" rx="3" width="20" height="18" fill="#fff" /><path d="M2 10V7q0-3 3-3h14q3 0 3 3v3Z" fill="#ff8f78"/><path d="M7 2v4M17 2v4" stroke-width="2.2"/><path d="M12 19q-7-4-4-6 2-1 4 1 2-2 4-1 3 2-4 6" stroke="none" fill="#ff8068"/></g>',
  map: '<path d="M2 6 8 3l8 3 6-3v15l-6 3-8-3-6 3Z" fill="#ffdc8e"/><path d="M8 3v15l8 3V6z" fill="#ffefb4"/><path d="m3 14 5-3 8 5 5-5v7l-5 3-8-3-5 2Z" fill="#9fcd8c"/><path d="M16 14C5 1 26-3 20 9Z" fill="#ff8161"/><circle cx="16" cy="6" r="1.8" fill="#fff1c4" stroke="none"/>',
};
export function icon(key) {
  return `<svg aria-hidden="true" class="ico ${key}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${["map", "calendar", "star"].includes(key) ? 1.35 : 2}" stroke-linejoin="round" stroke-linecap="round" fill="currentColor">${art[key]}</svg>`;
}

// The small sprite stays legible at cell size. Expressions and props have separate layers.
const pillow = `<g class="cushion">
  <path fill="#cb7847" stroke="none" d="M33 33Q59 49 87 33L75 26H45Z"/>
  <path fill="#ffdda2" d="M30 0C45-10 75-10 90 0C101-6 105-2 99 9Q103 17 98 25C104 36 100 40 88 33Q60 41 32 33C20 40 16 36 22 25Q17 17 21 9C15-2 19-6 30 0Z"/>
  <path fill="#fffaf0" stroke="none" d="M29 2Q60-13 91 2L99 0L96 9Q100 16 95 22L98 30L88 26Q60 36 32 26L22 30L25 22Q20 16 24 9L21 0Z"/>
  <path fill="none" stroke="#d59256" stroke-width="2" d="M24 4l7 5m65-5-7 5M24 30l7-7m65 7-7-7"/>
  <path fill="none" stroke="#c8834f" stroke-width="1.7" stroke-dasharray="3 4" d="M35 26Q60 34 85 26"/>
  <path fill="#ffda64" stroke="#da9145" stroke-width="1.5" d="M60 4l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>
</g>`;

export function pig(mood = "sleep", withPillow = false) {
  const panic = mood === "panic",
    peek = mood === "peek",
    blanket = mood === "sad";
  return `<svg class="pig ${mood}" viewBox="${withPillow ? "0 -14 120 114" : "0 0 120 100"}" fill="#eeab6d" stroke="#733c25" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.6" aria-hidden="true">
<g class="body">
<path fill="#ab603b" d="M22 42C-1 22 26 11 34 31M85 33C92 10 119 25 98 45"/>
<path d="M11 68C13 42 29 22 60 22S108 43 109 68Q111 90 60 90T11 68"/>
<path fill="#da8953" stroke="none" d="M14 74Q16 87 60 87T107 74Q85 83 60 83T14 74"/>
${withPillow ? pillow : peek ? "" : `<path fill="#ffcf60" d="M30 31Q16 27 11 43Q14 -1 58 6Q74 6 86 26Q55 18 30 31Z"/><path stroke="#fff6cf" stroke-width="6" d="M28 19h.1m15-6h.1m18 1h.1"/><path fill="#fff2ba" d="M28 25Q50 13 85 21Q94 25 87 32Q58 24 32 36Q22 38 28 25"/><circle fill="#fff6e1" cx="11" cy="43" r="9"/>`}
<g stroke="none" fill="#ff9274"><ellipse cx="28" cy="66" rx="10" ry="5"/><ellipse cx="92" cy="66" rx="10" ry="5"/></g>
<ellipse stroke="none" cx="60" cy="67" rx="19" ry="17" fill="#bc704b"/>
<path d="M54 60v1m12-1v1" stroke-width="4.5"/>
${panic ? '<ellipse cx="60" cy="74" rx="5" ry="7" fill="#f39780"/><path d="M25 54l11 3-11 3m69-6-11 3 11 3" fill="none"/>' : '<path d="M60 68v6m-4 3 4-3 4 3" fill="none"/><path class="lids" stroke-width="5" d="M26 56h9m50 0h9"/><g class="eyes" fill="#623420"><circle cx="31" cy="55" r="3"/><circle cx="89" cy="55" r="3"/></g>'}
${blanket ? '<path fill="#ffd774" d="M5 55Q50 94 114 55L109 89Q65 106 10 89Z"/><path d="M16 71Q56 93 101 72" stroke="#fff0a3" stroke-dasharray="5 6" fill="none"/>' : '<g fill="#b86f45"><path d="M15 84c2-17 26-16 26 0 0 12-27 13-26 0m9 7v-5m8 5v-5M79 84c2-17 26-16 26 0 0 12-27 13-26 0m9 7v-5m8 5v-5"/></g>'}
</g>
${panic ? '<path d="m96 15 2-10m9 16 8-9" stroke="#d7582b" stroke-width="6"/>' : mood === "sleep" ? '<path d="M93 10h8l-8 9h8m6-16h7l-7 8h7" fill="none" stroke-width="2.5"/><circle class="bubble" cx="68" cy="59" r="10" stroke-width="2" stroke="#81b8c5" fill="#dcfaffae"/>' : ""}
</svg>`;
}

// A larger, separately articulated sticker just for a perfect finish.
export function startledDundun() {
  return `<svg class="startled" viewBox="0 0 320 222" role="img"
    aria-label="吨吨惊得眼珠一转，用小短爪捧住脸，连睡帽都飞了起来"
    fill="#f4ae6c" stroke="#70361f" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="161" cy="209" rx="85" ry="7" fill="#efbe72" opacity=".48" stroke="none"/>
    <g class="burst" stroke="none">
      <path fill="#ffdf77" d="M91 198 49 196 75 171 7 161 57 137 18 86 85 106 61 43 125 83 161 17 181 77 238 32 235 98 310 72 270 130 313 160 250 170 282 198 214 191Z"/>
      <path fill="#fff0a5" d="M57 179 94 152 43 120 103 135 106 79 158 116 197 52 201 105 268 93 240 149 279 162 229 178 255 194 186 182Z"/>
      <g fill="#ff922b"><path d="M7 128 43 137 11 119ZM28 172 8 184 23 171ZM275 103 313 89 306 101ZM292 165 311 171 308 178Z"/></g>
      <path fill="#ffcc32" stroke="#df7925" stroke-width="3" d="M45 41Q49 32 53 44L56 49 66 52Q72 54 65 60L59 65 60 75Q61 81 54 78L45 73 36 77Q29 79 32 69L33 62 26 54Q22 47 33 48L41 48Z"/>
      <g fill="#ff612f" stroke="#99381a" stroke-width="3.4" transform="translate(239 12) rotate(14 25 32)">
        <path d="M9 37 1 11Q-2 1 12 2Q21 2 19 12L17 36Q14 40 9 37ZM35 34Q31 29 39 23 47 16 41 14 37 12 34 17Q30 21 24 15 21 12 25 7 34-3 48 3 64 11 52 24L45 33Q42 39 35 34Z"/>
        <circle cx="14" cy="49" r="6.5"/><circle cx="37" cy="46" r="6"/>
      </g>
      <path fill="#ffbf2d" stroke="#d97921" stroke-width="3" d="M285 165q2-7 5 0l4 8 10 3q5 1 0 5l-8 6 1 10q0 5-5 2l-8-6-9 3q-6 1-3-5l3-9-6-7q-3-4 3-4l9 1Z"/>
    </g>
    <g class="boing">
      <g transform="rotate(-6 160 145)">
        <g fill="#ae623f">
          <path d="M87 103C52 63 97 48 109 82Z"/>
          <path d="M207 78C223 42 261 63 232 101Z"/>
        </g>
        <path d="M65 158Q64 125 82 99C100 73 120 66 144 65L138 54 155 63 166 51 168 64 180 59 179 66C225 69 254 111 254 161Q252 206 169 205Q70 206 65 158Z"/>
        <path stroke="none" fill="#da8551" d="M69 166Q77 197 158 193T251 162Q247 203 163 203 82 203 69 166"/>
        <path stroke="#ffce91" stroke-width="6" d="M83 119 87 111M97 94 104 88"/>
        <g fill="#ff886f" stroke="none"><ellipse cx="95" cy="142" rx="19" ry="11"/><ellipse cx="225" cy="139" rx="18" ry="11"/></g>
        <path stroke="#ffbea2" stroke-width="3" d="m85 145 5-7m3 8 5-7M220 142l5-7m3 8 5-7"/>
        <g class="bug-eyes">
          <circle fill="#fffefa" cx="114" cy="98" r="29"/>
          <circle fill="#fffefa" cx="205" cy="98" r="25"/>
          <g class="pupils" fill="#4e2519" stroke="none"><circle cx="124" cy="103" r="7"/><circle cx="200" cy="88" r="5.7"/></g>
          <path stroke-width="5.5" d="M91 68 109 60M208 64l15 6"/>
        </g>
        <g class="muzzle">
          <path fill="#ac603c" stroke="none" d="M105 156C105 134 113 115 129 111Q159 104 191 109C208 111 215 131 216 153L215 169Q214 190 191 193Q160 197 127 193Q104 190 105 167Z"/>
          <path fill="#bd7249" stroke="none" d="M106 153Q108 113 132 111Q161 106 190 109Q211 111 215 148L215 159Q201 170 161 171Q120 171 106 160Z"/>
          <g fill="#51291c" stroke="none">
            <path d="M140 118Q145 117 150 124Q151 128 146 126Q136 122 140 118Z"/>
            <path d="M179 118Q174 117 169 124Q168 128 173 126Q183 122 179 118Z"/>
          </g>
          <path d="M153 132L160 137 167 132M160 137Q160 147 164 151" fill="none" stroke-width="3.8" stroke="#562815"/>
          <path d="M115 145 100 141M113 154 96 155M116 162 103 167M206 143 221 139M208 152 225 153M205 160 218 166" stroke="#854628" stroke-width="2.1"/>
        </g>
        <g class="gasp">
          <path fill="#55271e" stroke="#542617" stroke-width="4" d="M164 150C177 144 182 157 176 168C170 180 156 178 154 167Q152 156 164 150Z"/>
          <path fill="#ff9782" stroke="none" d="M157 167Q162 158 174 166C169 175 160 176 157 167Z"/>
        </g>
        <g class="hold-cheeks">
          <g class="paw-left">
            <g transform="translate(4 21) scale(.9)">
              <path fill="#eda464" d="M98 200C77 207 57 190 60 167Q66 145 89 156L110 177Q116 192 98 200Z"/>
              <path fill="#b66b43" d="M76 182C63 172 66 148 83 144Q96 141 107 155C119 171 110 183 98 186Q86 189 76 182Z"/>
              <path fill="none" stroke-width="3.8" d="m79 147 3 8m10-10 1 8"/>
            </g>
          </g>
          <g class="paw-right">
            <g transform="translate(28 21) scale(.9)">
              <path fill="#eda464" d="M222 199C243 205 262 188 260 164Q254 143 231 154L210 175Q205 191 222 199Z"/>
              <path fill="#b66b43" d="M244 180C257 170 254 146 237 142Q224 139 213 153C201 169 210 181 222 184Q234 187 244 180Z"/>
              <path fill="none" stroke-width="3.8" d="m241 145-3 8m-10-10-1 8"/>
            </g>
          </g>
        </g>
      </g>
    </g>
    <g class="flying-cap">
      <g transform="translate(58 9) rotate(-19 56 24)">
        <path fill="#ffcb49" d="M8 37Q10-1 62 0Q91 1 106 34L42 31Q26 18 8 37Z"/>
        <path stroke="#fff7d6" stroke-width="8" d="M30 15h.1m18-5h.1m12 9h.1M76 12h.1m15 10h.1"/>
        <path fill="#fff1b5" d="M42 25Q71 20 107 29Q117 33 110 43Q106 47 96 43Q71 36 42 41Q32 42 33 33Q33 26 42 25Z"/>
        <circle fill="#fffaf0" cx="10" cy="37" r="11"/>
      </g>
    </g>
    <g class="sweat" fill="#94e4f4" stroke="#4185ab" stroke-width="2.6">
      <path d="M74 92Q44 101 51 84Q58 73 74 92ZM241 88Q253 59 263 71Q272 84 241 88Z"/>
      <path d="M251 95Q271 89 269 99Q266 108 251 95Z"/>
    </g>
  </svg>`;
}
