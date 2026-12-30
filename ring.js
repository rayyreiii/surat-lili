// The ring setting, ink case and satin ribbon share one SVG coordinate system.
window.promiseBox = function promiseBox() {
  const mirror=shape=>shape+'<g transform="translate(480 0) scale(-1 1)">'+shape+'</g>';
  const sparkle=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/16})"><path fill="#fffef6" d="M0 -22 Q1 -2 16 0 Q1 2 0 22 Q-1 2 -16 0 Q-1 -2 0 -22"/></g>`;
  const halo=[[240,173],[227,165],[212,162],[198,167],[187,177],[182,191],[183,206],[189,219],[198,231],[209,242],[221,252],[233,261]];
  const stones=halo.concat(halo.slice(1).map(([x,y])=>[480-x,y])).map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${(i*67)%360})">
    <circle r="7" fill="#f78fb6" stroke="#ffddb4" stroke-width="1.3"/>
    <path fill="#fff6ec" d="M-5 0L0 -6 3 -3 1 0 -1 -2Z M1 4L5 0 4 4Z"/><circle r="2.5" fill="#ffb4db"/>
  </g>`).join('');
  const prong=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="6.2" ry="7" fill="#ebb394" stroke="#9a4f37" stroke-width="1"/>`;
  const wings=mirror(`<g stroke-linejoin="round">
    <path d="M186 204Q164 178 118 200Q143 246 182 230" fill="#a9a3b7" stroke="#725674" stroke-width="3"/>
    <path d="M122 199Q159 179 181 205Q182 235 153 227Q135 224 122 199Z" fill="#f8fdff" stroke="#a095af" stroke-width="2"/>
    <path d="M123 199L151 201 142 193 159 195 169 202 153 215 133 211Z" fill="#b6b7da"/>
    <path d="M153 215L135 210 149 222 162 227 172 220Z" fill="#d4c0d2"/>
    <path d="M151 202L165 220 163 204 174 210 159 194Z" fill="#ffffff"/>
    <path d="M130 201L153 214 175 201 160 205 148 214Z" fill="#ffffff"/>
    <path d="M119 201q6 -8 15 -6M165 230l-4 -9M172 192l-4 8" fill="none" stroke="#a9a3b7" stroke-width="7" stroke-linecap="round"/>
    </g>`);
  const loop=mirror(`<path d="M237 157Q188 83 159 97C134 108 138 142 149 154Q169 182 236 168Z" fill="#ff92b0" stroke="#9b3954" stroke-width="2"/>
    <path d="M227 163Q184 129 154 139Q152 168 227 163" fill="#a13459"/>
    <path d="M155 136Q172 121 225 156M152 119Q159 92 177 106" fill="none" stroke="#fff1e3" stroke-width="3" stroke-linecap="round"/>
    <path d="M224 162C175 170 187 210 131 214L155 226 141 246Q190 236 199 206T234 176" fill="#ff92b0" stroke="#ac3957" stroke-width="2"/>
    <path d="M154 236C199 216 182 191 214 175" stroke="#ffdddb" stroke-width="3" fill="none"/>`);
  return `<svg class="jewel" viewBox="0 0 480 454" aria-hidden="true">
  <defs>
    <path id="rb-heart" d="M240 185C214 156 179 191 201 217Q214 235 240 253Q268 233 280 216C302 184 262 159 240 185Z"/>
    <clipPath id="rb-cut"><use href="#rb-heart"/></clipPath>
  </defs>
  <ellipse cx="240" cy="406" rx="189" ry="25" fill="#080926" opacity=".54"/>
  <g class="inner-lid">
    <path d="M78 229L61 83Q55 25 120 24H360Q425 25 419 83L402 229Z" fill="#802846" stroke="#40142e" stroke-width="5"/>
    <path d="M84 225L69 81Q64 31 121 31H359Q416 31 411 81L396 225Z" fill="#b24865" stroke="#53203a" stroke-width="4"/>
    <path d="M97 228L81 84Q76 44 124 43H356Q404 44 399 84L383 228Z" fill="#421932" stroke="#85183e" stroke-width="3"/>
    <path d="M205 79Q222 78 233 89M275 79Q258 78 247 89M240 92Q226 80 240 65Q254 80 240 92M224 91Q210 90 204 78M276 78Q270 90 256 91" fill="none" stroke="#ff94ac" stroke-width="2" stroke-linecap="round"/>
  </g>
  <path d="M54 289L67 376Q72 406 108 408H372Q408 406 413 376L426 289Z" fill="#802846" stroke="#50132e" stroke-width="5"/>
  <path d="M72 369Q76 391 111 391H369Q404 391 408 369" fill="none" stroke="#f39991" stroke-width="2"/>
  <path d="M82 212Q94 201 120 202H360Q386 201 398 212L431 281Q445 323 395 326H85Q35 323 49 281Z" fill="#b24865" stroke="#321e2c" stroke-width="5"/>
  <path d="M88 218Q94 210 123 210H357Q386 210 392 218L424 282Q436 315 392 317H88Q44 315 56 282Z" fill="none" stroke="#53203a" stroke-width="4"/>
  <path d="M99 224Q105 217 132 217H348Q375 217 381 224L409 278Q420 304 380 305H100Q60 304 71 278Z" fill="#f2d7cf" stroke="#7f2943" stroke-width="3"/>
  <path d="M80 265Q93 249 125 252Q236 261 355 252Q387 249 400 265Q368 255 344 259Q233 271 136 259Q103 256 80 265" fill="#b45b69" opacity=".7"/>
  <ellipse cx="240" cy="264" rx="94" ry="13" fill="#964052" opacity=".30"/>
  <g class="ring-rise"><g class="band-detail" transform="translate(240 198) scale(1.26) translate(-240 -202)">
    <path fill-rule="evenodd" d="M125 196C125 86 355 86 355 196C355 284 125 284 125 196ZM145 196C145 263 335 263 335 196C335 113 145 113 145 196Z" fill="#a9a3b7" stroke="#613f57" stroke-width="3.5"/>
    <path d="M134 190C140 99 340 99 346 190" stroke="#dddcea" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M140 170C165 101 324 111 340 170" stroke="white" stroke-width="2.4" fill="none"/>
    ${wings}
    <path d="M240 163C205 131 151 175 181 222Q190 242 240 276Q290 242 299 222C329 175 275 131 240 163Z" fill="#ebb394" stroke="#714257" stroke-width="3"/>
    ${stones}
    <use href="#rb-heart" fill="#f78fb6" stroke="#943354" stroke-width="4"/>
    <g clip-path="url(#rb-cut)">
      ${mirror(`<path d="M240 210L191 201 207 172 221 194Z" fill="#f799bd"/>
        <path d="M240 210L221 194 210 171 235 176Z" fill="#d94086"/>
        <path d="M240 210L229 192 240 182Z" fill="#ffdae5"/>
        <path d="M240 210L199 218 196 197Z" fill="#ffcdde"/>
        <path d="M240 210L199 218 222 229Z" fill="#ef68ad"/>
        <path d="M240 210L218 240 224 220Z" fill="#b92773"/>
        <path d="M240 210L218 240 240 253Z" fill="#ffbcd9"/>
        <path d="M240 210L230 235 240 253Z" fill="#f26bb1"/>
        <path d="M203 202L210 184 220 181 213 192Z" fill="#fff4e8"/>
        <path d="M240 210L219 207 209 199Z" fill="#fff3ef"/>`)}
      <path d="M240 211L268 217 247 241Z" fill="#fff1f9" opacity=".7"/>
      <path class="gem-flash" d="M174 148L207 148 148 266 115 266Z" fill="#fff" opacity=".63"/>
    </g>
    ${prong(210,181)}${prong(270,181)}${prong(240,255)}
    <g class="ring-star">${sparkle(276,177,18)}${sparkle(138,198,9)}${sparkle(211,121,11)}</g>
  </g></g>
  <g class="box-lid">
    <path d="M45 205L47 281Q50 316 91 317H389Q430 316 433 281L435 205Z" fill="#802846" stroke="#571331" stroke-width="5"/>
    <path d="M51 276Q56 300 95 301H385Q424 300 429 276" fill="none" stroke="#53203a" stroke-width="6"/>
    <path d="M86 111Q93 92 138 92H342Q387 92 394 111L435 200Q446 242 391 245H89Q34 242 45 200Z" fill="#b84464" stroke="#65183d" stroke-width="4"/>
    <g class="bow"><path d="M220 91H260L265 245V304H215V245Z" fill="#ff92b0"/>${loop}
      <path d="M223 148Q239 140 257 149L259 177Q238 186 221 175Z" fill="#ff92b0" stroke="#a13856" stroke-width="2"/>
    </g>
  </g>
  <g transform="translate(240 323)">
    <path d="M0 27C-63 -14 -16 -33 0 -14C16 -33 63 -14 0 27Z" fill="#ebb394" stroke="#812843" stroke-width="3"/>
    <path d="M0 15C-36 -8 -10 -20 0 -4C10 -20 36 -8 0 15Z" fill="#f78fb6" stroke="#ffebbd" stroke-width="2"/>
  </g>
  </svg>`;
};
